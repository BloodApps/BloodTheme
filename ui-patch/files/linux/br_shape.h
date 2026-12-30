// Shaping for real chat text on Linux: bidi order (UAX #9, FriBidi), one font per grapheme
// cluster (Fontconfig), and colour emoji. Header-only and static, so text_linux.c (paint) and
// wgpu_linux.c (measure) each own an instance and need no lock between them.
#ifndef BR_SHAPE_H
#define BR_SHAPE_H
#include <fribidi/fribidi.h>
#include <fontconfig/fontconfig.h>
#include <ft2build.h>
#include FT_FREETYPE_H
#include FT_COLOR_H
#include <hb.h>
#include <hb-ft.h>
#include <math.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include "ui_linux.h"
UI_LINUX_DEP_LIB("fribidi");

#define BR_FILES 200u  // fallback files; their font slots are UI_FACE_SLOTS + 1 + index
#define BR_SIZED 48u
#define BR_SEEN  4096u

typedef struct { char path[512]; int index; bool color; } BrFile;
typedef struct { FT_Face ft; hb_font_t *hb; uint32_t file, px_q4; float zoom; uint64_t used; } BrSized;
typedef struct {
    uint32_t gid, cluster;
    float    adv, dx, dy;
    uint16_t file;   // 0 the run's own face, else fallback file index + 1
    uint8_t  level;
    bool     blank;
} BrGlyph;
typedef struct {
    FT_Library ft;
    hb_buffer_t *buf;
    FcFontSet *sorted, *emoji;
    BrFile   files[BR_FILES];
    uint32_t nfiles;
    BrSized  sized[BR_SIZED];
    uint64_t clock;
    struct { uint32_t cp; uint16_t file; bool emoji, set; } seen[BR_SEEN];
    BrGlyph  *out; uint32_t out_cap;
    uint32_t *cps, *at; uint16_t *font; uint32_t cap;
    FriBidiCharType *types; FriBidiBracketType *br; FriBidiLevel *lv;
    bool ready, failed;
} BrText;

static FcFontSet *br_sort(const char *family) {
    FcPattern *p = FcPatternBuild(NULL, FC_FAMILY, FcTypeString, (const FcChar8 *)family, (char *)NULL);
    if (!p) return NULL;
    FcConfigSubstitute(NULL, p, FcMatchPattern);
    FcDefaultSubstitute(p);
    FcResult r;
    FcFontSet *s = FcFontSort(NULL, p, FcTrue, NULL, &r);
    FcPatternDestroy(p);
    return s;
}
static bool br_init(BrText *b) {
    if (b->ready || b->failed) return b->ready;
    b->failed = true;
    if (FT_Init_FreeType(&b->ft) != 0) return false;
    b->buf = hb_buffer_create();
    // Without these lists the text still shows, in the run's own font.
    b->sorted = br_sort("sans-serif");
    b->emoji = br_sort("emoji");
    b->failed = false;
    return b->ready = true;
}
static inline void br_free(BrText *b) {
    for (uint32_t i = 0; i < BR_SIZED; i++) {
        if (b->sized[i].hb) hb_font_destroy(b->sized[i].hb);
        if (b->sized[i].ft) FT_Done_Face(b->sized[i].ft);
    }
    if (b->buf) hb_buffer_destroy(b->buf);
    if (b->sorted) FcFontSetDestroy(b->sorted);
    if (b->emoji) FcFontSetDestroy(b->emoji);
    if (b->ft) FT_Done_FreeType(b->ft);
    free(b->out); free(b->cps); free(b->at); free(b->font); free(b->types); free(b->br); free(b->lv);
    memset(b, 0, sizeof(*b));
}
static uint16_t br_file(BrText *b, FcPattern *p, bool color) {
    FcChar8 *path = NULL; int ix = 0;
    if (FcPatternGetString(p, FC_FILE, 0, &path) != FcResultMatch) return 0;
    if (FcPatternGetInteger(p, FC_INDEX, 0, &ix) != FcResultMatch) ix = 0;
    if (ix < 0 || strlen((const char *)path) >= sizeof(b->files[0].path)) return 0;
    for (uint32_t i = 0; i < b->nfiles; i++)
        if (b->files[i].index == ix && strcmp(b->files[i].path, (const char *)path) == 0) return (uint16_t)(i + 1u);
    if (b->nfiles == BR_FILES) return 0;
    BrFile *f = &b->files[b->nfiles++];
    strcpy(f->path, (const char *)path); f->index = ix; f->color = color;
    return (uint16_t)b->nfiles;
}
// The first installed font with a glyph for cp: colour fonts first for an emoji cluster.
static uint16_t br_font_for(BrText *b, uint32_t cp, bool emoji) {
    uint32_t h = (cp * 2654435761u) >> 20;
    if (b->seen[h].set && b->seen[h].cp == cp && b->seen[h].emoji == emoji) return b->seen[h].file;
    uint16_t got = 0;
    for (int pass = emoji ? 0 : 1; pass < 2 && !got; pass++) {
        FcFontSet *s = pass == 0 ? b->emoji : b->sorted;
        for (int i = 0; s && i < s->nfont && !got; i++) {
            FcCharSet *cs = NULL; FcBool col = FcFalse;
            (void)FcPatternGetBool(s->fonts[i], FC_COLOR, 0, &col);
            if ((pass == 0) != (col == FcTrue)) continue;
            if (FcPatternGetCharSet(s->fonts[i], FC_CHARSET, 0, &cs) == FcResultMatch && FcCharSetHasChar(cs, cp))
                got = br_file(b, s->fonts[i], col == FcTrue);
        }
    }
    b->seen[h].cp = cp; b->seen[h].emoji = emoji; b->seen[h].file = got; b->seen[h].set = true;
    return got;
}
// Sizes a face to px_q4 quarter pixels; a bitmap-only (emoji) face takes its nearest strike and
// answers how far to shrink it.
static float br_size_face(FT_Face f, uint32_t px_q4) {
    if (FT_IS_SCALABLE(f)) return FT_Set_Char_Size(f, 0, (FT_F26Dot6)(px_q4 * 16u), 72, 72) == 0 ? 1.0f : 0.0f;
    if (f->num_fixed_sizes <= 0) return 0.0f;
    int best = 0;
    float want = (float)px_q4 / 4.0f;
    for (int i = 1; i < f->num_fixed_sizes; i++) {
        float h = (float)f->available_sizes[i].y_ppem / 64.0f, k = (float)f->available_sizes[best].y_ppem / 64.0f;
        if ((k < want && h > k) || (h >= want && h < k)) best = i;
    }
    if (f->available_sizes[best].y_ppem <= 0 || FT_Select_Size(f, best) != 0) return 0.0f;
    return want / ((float)f->available_sizes[best].y_ppem / 64.0f);
}
static BrSized *br_sized(BrText *b, uint32_t file, uint32_t px_q4) {
    BrSized *cold = &b->sized[0];
    for (uint32_t i = 0; i < BR_SIZED; i++) {
        BrSized *s = &b->sized[i];
        if (s->ft && s->file == file && s->px_q4 == px_q4) { s->used = ++b->clock; return s; }
        if (s->used < cold->used) cold = s;
    }
    if (cold->hb) hb_font_destroy(cold->hb);
    if (cold->ft) FT_Done_Face(cold->ft);
    memset(cold, 0, sizeof(*cold));
    if (FT_New_Face(b->ft, b->files[file].path, b->files[file].index, &cold->ft) != 0) { cold->ft = NULL; return NULL; }
    cold->zoom = br_size_face(cold->ft, px_q4);
    cold->hb = cold->zoom > 0.0f ? hb_ft_font_create_referenced(cold->ft) : NULL;
    if (!cold->hb) { FT_Done_Face(cold->ft); memset(cold, 0, sizeof(*cold)); return NULL; }
    hb_ft_font_set_load_flags(cold->hb, FT_LOAD_DEFAULT | FT_LOAD_TARGET_LIGHT | FT_LOAD_COLOR);
    cold->file = file; cold->px_q4 = px_q4; cold->used = ++b->clock;
    return cold;
}
static bool br_emoji_default(uint32_t c) {
    if (c >= 0x1F000u) return c <= 0x1FAFFu;
    static const uint16_t r[][2] = {{0x231A,0x231B},{0x23E9,0x23EC},{0x23F0,0x23F0},{0x23F3,0x23F3},{0x25FD,0x25FE},{0x2614,0x2615},{0x2648,0x2653},{0x267F,0x267F},{0x2693,0x2693},{0x26A1,0x26A1},{0x26AA,0x26AB},{0x26BD,0x26BE},{0x26C4,0x26C5},{0x26CE,0x26CE},{0x26D4,0x26D4},{0x26EA,0x26EA},{0x26F2,0x26F3},{0x26F5,0x26F5},{0x26FA,0x26FA},{0x26FD,0x26FD},{0x2705,0x2705},{0x270A,0x270B},{0x2728,0x2728},{0x274C,0x274C},{0x274E,0x274E},{0x2753,0x2755},{0x2757,0x2757},{0x2795,0x2797},{0x27B0,0x27B0},{0x27BF,0x27BF},{0x2B1B,0x2B1C},{0x2B50,0x2B50},{0x2B55,0x2B55}};
    for (size_t i = 0; i < sizeof(r) / sizeof(r[0]); i++) if (c >= r[i][0] && c <= r[i][1]) return true;
    return false;
}
static bool br_extends(uint32_t prev, uint32_t c, uint32_t ri_before) {
    if (c == 0x200Du || prev == 0x200Du || (c >= 0xFE00u && c <= 0xFE0Fu) || c == 0x20E3u) return true;
    if ((c >= 0x1F3FBu && c <= 0x1F3FFu) || (c >= 0xE0020u && c <= 0xE007Fu)) return true;
    if (c >= 0x1F1E6u && c <= 0x1F1FFu) return (ri_before & 1u) != 0u;
    hb_unicode_general_category_t g = hb_unicode_general_category(hb_unicode_funcs_get_default(), c);
    return g == HB_UNICODE_GENERAL_CATEGORY_NON_SPACING_MARK || g == HB_UNICODE_GENERAL_CATEGORY_SPACING_MARK ||
           g == HB_UNICODE_GENERAL_CATEGORY_ENCLOSING_MARK;
}
static bool br_grow(BrText *b, uint32_t n) {
    if (n <= b->cap) return true;
    size_t cap = (size_t)n * 2u + 64u;
    free(b->cps); free(b->at); free(b->font); free(b->types); free(b->br); free(b->lv);
    b->cps = malloc(cap * 4u); b->at = malloc((cap + 1u) * 4u); b->font = malloc(cap * 2u);
    b->types = malloc(cap * sizeof(*b->types)); b->br = malloc(cap * sizeof(*b->br)); b->lv = malloc(cap * sizeof(*b->lv));
    b->cap = b->cps && b->at && b->font && b->types && b->br && b->lv ? (uint32_t)cap : 0u;
    return b->cap != 0u;
}
static bool br_push(BrText *b, uint32_t n, BrGlyph g) {
    if (n >= b->out_cap) {
        uint32_t cap = b->out_cap ? b->out_cap * 2u : 512u;
        BrGlyph *o = realloc(b->out, (size_t)cap * sizeof(BrGlyph));
        if (!o) return false;
        b->out = o; b->out_cap = cap;
    }
    b->out[n] = g;
    return true;
}
// Shapes one paragraph. The glyphs come back in the order of the text, each with its bidi level;
// br_visual gives the order on screen of any part of them, so lines can be broken first.
static uint32_t br_shape(BrText *b, FT_Face pft, hb_font_t *phb, uint32_t px_q4, const uint8_t *s, uint32_t len, float *width) {
    *width = 0.0f;
    if (len == 0u || !br_init(b) || !br_grow(b, len)) return 0;
    uint32_t n = 0;
    bool plain = true;
    for (uint32_t i = 0; i < len;) {
        uint32_t c = s[i], k = c < 0x80u ? 1u : c < 0xE0u ? 2u : c < 0xF0u ? 3u : 4u;
        if (k > 1u) { c &= 0x7Fu >> k; for (uint32_t j = 1; j < k && i + j < len; j++) c = (c << 6) | (s[i + j] & 0x3Fu); }
        if (c >= 0x0590u) plain = false;
        b->cps[n] = c; b->at[n++] = i; i += k;
    }
    b->at[n] = len;
    if (plain) memset(b->lv, 0, n * sizeof(*b->lv));
    else {
        FriBidiParType base = FRIBIDI_PAR_ON;
        fribidi_get_bidi_types(b->cps, (FriBidiStrIndex)n, b->types);
        fribidi_get_bracket_types(b->cps, (FriBidiStrIndex)n, b->types, b->br);
        if (!fribidi_get_par_embedding_levels_ex(b->types, b->br, (FriBidiStrIndex)n, &base, b->lv))
            memset(b->lv, 0, n * sizeof(*b->lv)); // out of memory: in the order of the text
    }
    // One font for each grapheme cluster.
    for (uint32_t i = 0, ri = 0; i < n;) {
        uint32_t e = i + 1u;
        ri = b->cps[i] >= 0x1F1E6u && b->cps[i] <= 0x1F1FFu ? 1u : 0u;
        while (e < n && br_extends(b->cps[e - 1u], b->cps[e], ri)) { if (ri) ri++; e++; }
        bool emoji = br_emoji_default(b->cps[i]), text_vs = false, has = true;
        for (uint32_t j = i; j < e; j++) {
            uint32_t c = b->cps[j];
            if (c == 0xFE0Fu || c == 0x20E3u) emoji = true;
            if (c == 0xFE0Eu) text_vs = true;
            if (c >= 0x20u && c != 0x200Du && !(c >= 0xFE00u && c <= 0xFE0Fu) && FT_Get_Char_Index(pft, c) == 0) has = false;
        }
        emoji = emoji && !text_vs;
        uint16_t f = has && !emoji ? 0u : br_font_for(b, b->cps[i], emoji);
        for (uint32_t j = i; j < e; j++) b->font[j] = f;
        i = e;
    }
    uint32_t out = 0;
    for (uint32_t i = 0; i < n;) {
        uint32_t e = i + 1u;
        hb_unicode_funcs_t *uf = hb_unicode_funcs_get_default();
        hb_script_t sc = hb_unicode_script(uf, b->cps[i]);
        for (; e < n && b->font[e] == b->font[i] && b->lv[e] == b->lv[i]; e++) {
            hb_script_t t = hb_unicode_script(uf, b->cps[e]);
            if (t == HB_SCRIPT_COMMON || t == HB_SCRIPT_INHERITED) continue;
            if (sc == HB_SCRIPT_COMMON || sc == HB_SCRIPT_INHERITED) sc = t;
            else if (sc != t) break;
        }
        BrSized *sz = b->font[i] ? br_sized(b, b->font[i] - 1u, px_q4) : NULL;
        hb_font_t *hb = sz ? sz->hb : phb;
        float zoom = sz ? sz->zoom : 1.0f;
        hb_buffer_clear_contents(b->buf);
        hb_buffer_set_cluster_level(b->buf, HB_BUFFER_CLUSTER_LEVEL_MONOTONE_CHARACTERS);
        hb_buffer_add_utf8(b->buf, (const char *)s, (int)len, b->at[i], (int)(b->at[e] - b->at[i]));
        hb_buffer_set_direction(b->buf, (b->lv[i] & 1) ? HB_DIRECTION_RTL : HB_DIRECTION_LTR);
        hb_buffer_set_script(b->buf, sc);
        hb_buffer_set_language(b->buf, hb_language_get_default());
        bool fixed = !sz && FT_IS_FIXED_WIDTH(pft);
        static const hb_feature_t off[2] = {{HB_TAG('l','i','g','a'),0,0,(unsigned)-1},{HB_TAG('c','l','i','g'),0,0,(unsigned)-1}};
        hb_shape(hb, b->buf, fixed ? off : NULL, fixed ? 2u : 0u);
        unsigned int cnt = 0;
        const hb_glyph_info_t *in = hb_buffer_get_glyph_infos(b->buf, &cnt);
        const hb_glyph_position_t *po = hb_buffer_get_glyph_positions(b->buf, &cnt);
        for (unsigned int k = 0; k < cnt; k++) {
            unsigned int j = (b->lv[i] & 1) ? cnt - 1u - k : k;
            uint8_t ch = in[j].cluster < len ? s[in[j].cluster] : 0u;
            BrGlyph g = {.gid = in[j].codepoint, .cluster = in[j].cluster, .file = sz ? b->font[i] : 0u, .level = (uint8_t)b->lv[i],
                .adv = (float)po[j].x_advance / 64.0f * zoom, .dx = (float)po[j].x_offset / 64.0f * zoom, .dy = (float)po[j].y_offset / 64.0f * zoom};
            if (ch == '\t' || ch == '\r' || ch == '\n') {
                hb_codepoint_t sp = 0;
                g.blank = true;
                g.adv = ch == '\t' && hb_font_get_nominal_glyph(phb, ' ', &sp) ? (float)hb_font_get_glyph_h_advance(phb, sp) / 64.0f : 0.0f;
            }
            if (!br_push(b, out, g)) return out;
            *width += g.adv;
            out++;
        }
        i = e;
    }
    return out;
}
// Rule L2: the screen order of glyphs [0, n) whose levels are known, written to ord.
static void br_visual(const BrGlyph *g, uint32_t n, uint32_t *ord) {
    uint8_t hi = 0;
    for (uint32_t i = 0; i < n; i++) { ord[i] = i; if (g[i].level > hi) hi = g[i].level; }
    for (uint8_t l = hi; l > 0; l--)
        for (uint32_t i = 0; i < n; i++) {
            if (g[ord[i]].level < l) continue;
            uint32_t e = i;
            while (e < n && g[ord[e]].level >= l) e++;
            for (uint32_t a = i, z = e - 1u; a < z; a++, z--) { uint32_t t = ord[a]; ord[a] = ord[z]; ord[z] = t; }
            i = e;
        }
}
#endif

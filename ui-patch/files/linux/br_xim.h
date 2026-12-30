// Input methods on X11 (ibus, fcitx5) through the XIM protocol and libxcb-imdkit.
// Keys go to the input method first. It gives them back, or sends text.
// One BrXim per window, used only by the thread that reads the window's events.
#if UI_LINUX_HAS_TEXT_INPUT && __has_include(<xcb-imdkit/imclient.h>) && __has_include(<xcb-imdkit/encoding.h>)
#include <xcb-imdkit/imclient.h>
#include <xcb-imdkit/encoding.h>
UI_LINUX_DEP_LIB("xcb-imdkit");

static xcb_atom_t intern(xcb_connection_t *c, const char *name);

typedef struct { xcb_key_press_event_t *at; uint32_t from, to, cap; } BrKeys;

typedef struct BrXim BrXim;
struct BrXim {
    xcb_xim_t   *im;
    xcb_xic_t    ic;
    int          screen;
    xcb_atom_t   servers;     // the list of input methods on the root window
    bool         open, lost;  // the server answered; the server went away
    bool         asked, made; // asked for the styles; asked for the context
    bool         ready, focused, busy; // busy: waits for the answer to a new caret place
    uint32_t     style;       // 0 until the server named its styles
    uint32_t     mask;        // the events the server wants
    bool         spot_sent;
    xcb_point_t  spot;
    UiImeCursor  cur;
    BrKeys       held, back;  // keys for the server while busy; keys it gave back
};

static bool br_keys_push(BrKeys *q, const xcb_key_press_event_t *e) {
    if (q->to == q->cap && q->from > 0u) {
        memmove(q->at, q->at + q->from, (size_t)(q->to - q->from) * sizeof(*q->at));
        q->to -= q->from; q->from = 0u;
    }
    if (q->to == q->cap) {
        uint32_t cap = q->cap ? q->cap * 2u : 32u;
        xcb_key_press_event_t *at = realloc(q->at, (size_t)cap * sizeof(*at));
        if (!at) return false;
        q->at = at; q->cap = cap;
    }
    q->at[q->to++] = *e;
    return true;
}
static bool br_keys_pop(BrKeys *q, xcb_key_press_event_t *e) {
    if (q->from == q->to) return false;
    *e = q->at[q->from++];
    if (q->from == q->to) q->from = q->to = 0u;
    return true;
}

// The callbacks run inside xcb_xim_filter_event. Requests made there can get stuck in the queue of
// the library, so the callbacks only take notes and br_xim_settle acts on them.
static char *br_xim_utf8(xcb_xim_t *im, const char *s, uint32_t n, size_t *out_n) {
    if (n == 0u || !s) return NULL;
    if (xcb_xim_get_encoding(im) != XCB_XIM_UTF8_STRING) return xcb_compound_text_to_utf8(s, n, out_n);
    char *r = malloc((size_t)n + 1u);
    if (r) { memcpy(r, s, n); r[n] = 0; *out_n = n; }
    return r;
}
static void br_xim_back(xcb_xim_t *im, xcb_xic_t ic, xcb_key_press_event_t *e, void *d) {
    (void)im; (void)ic;
    (void)br_keys_push(&((LinuxShell *)d)->xim->back, e);
}
static void br_xim_mask(xcb_xim_t *im, xcb_xic_t ic, uint32_t forward, uint32_t sync, void *d) {
    (void)im; (void)ic; (void)sync;
    ((LinuxShell *)d)->xim->mask = forward;
}
static void br_xim_commit(xcb_xim_t *im, xcb_xic_t ic, uint32_t flag, char *str, uint32_t len,
                          uint32_t *sym, size_t nsym, void *d) {
    (void)ic; (void)flag;
    LinuxShell *s = d; size_t n = 0u; char *u = br_xim_utf8(im, str, len, &n);
    if (u && n > 0u) {
        pthread_mutex_lock(&s->mu);
        (void)ui_linux_ime_queue_commit_locked(s, (const uint8_t *)u, (uint32_t)n, s->ime_preedit.len > 0u, mono_ns());
        pthread_mutex_unlock(&s->mu);
    } else if (nsym > 0u && sym[0] != XKB_KEY_NoSymbol) {
        // A key instead of text.
        key_down_sym_repeat(s, sym[0], xkb_keysym_to_utf32(sym[0]), false);
    }
    free(u);
}
// The byte where character `chars` of u starts, or n when there are fewer.
static size_t br_xim_at(const char *u, size_t n, uint32_t chars) {
    size_t c = 0u;
    while (c < n && chars > 0u) { c++; while (c < n && ((uint8_t)u[c] & 0xC0u) == 0x80u) c++; chars--; }
    return c;
}
// Puts u in place of `count` characters of the composed text, starting at `first`.
static void br_xim_preedit(LinuxShell *s, uint32_t first, uint32_t count, const char *u, size_t n, uint32_t caret) {
    pthread_mutex_lock(&s->mu);
    const char *old = ui_ime_buf_data(&s->ime_preedit);
    size_t len = s->ime_preedit.len, a = br_xim_at(old, len, first), b = a + br_xim_at(old + a, len - a, count);
    size_t total = a + n + (len - b);
    char *t = malloc(total + 1u);
    if (t) {
        memcpy(t, old, a);
        if (n > 0u) memcpy(t + a, u, n);
        memcpy(t + a + n, old + b, len - b);
        if (ui_ime_buf_set(&s->ime_preedit, (const uint8_t *)t, total)) {
            // ui reads the text only when mods holds its length.
            int32_t c = (int32_t)br_xim_at(ui_ime_buf_data(&s->ime_preedit), s->ime_preedit.len, caret);
            if (len > 0u || total > 0u) (void)ui_linux_push_locked(s, (HostEvent){ .kind = UI_EV_PREEDIT, .mods = s->ime_preedit.len, .a = c, .b = c, .t_ns = mono_ns() });
        }
        free(t);
    }
    pthread_mutex_unlock(&s->mu);
}
static void br_xim_draw(xcb_xim_t *im, xcb_xic_t ic, xcb_im_preedit_draw_fr_t *f, void *d) {
    (void)ic;
    size_t n = 0u;
    // Status bit 0: no new text, the change only removes some.
    char *u = (f->status & 1u) ? NULL : br_xim_utf8(im, (const char *)f->preedit_string, f->length_of_preedit_string, &n);
    br_xim_preedit(d, f->chg_first, f->chg_length, u, u ? n : 0u, f->caret);
    free(u);
}
static void br_xim_done(xcb_xim_t *im, xcb_xic_t ic, void *d) { (void)im; (void)ic; br_xim_preedit(d, 0u, UINT32_MAX, NULL, 0u, 0u); }
static void br_xim_opened(xcb_xim_t *im, void *d) { (void)im; ((LinuxShell *)d)->xim->open = true; }
static void br_xim_gone(xcb_xim_t *im, void *d) { (void)im; ((LinuxShell *)d)->xim->lost = true; }
static void br_xim_placed(xcb_xim_t *im, xcb_xic_t ic, void *d) { (void)im; (void)ic; ((LinuxShell *)d)->xim->busy = false; }
static void br_xim_ic(xcb_xim_t *im, xcb_xic_t ic, void *d) {
    (void)im;
    BrXim *x = ((LinuxShell *)d)->xim;
    x->ic = ic; x->ready = ic != 0;
}
// Takes the best style the server has. Without callbacks it shows the composed text itself.
static void br_xim_styles(xcb_xim_t *im, xcb_im_get_im_values_reply_fr_t *r, void *d) {
    (void)im;
    static const uint32_t want[] = {
        XCB_IM_PreeditCallbacks | XCB_IM_StatusNothing, XCB_IM_PreeditCallbacks | XCB_IM_StatusNone,
        XCB_IM_PreeditPosition | XCB_IM_StatusNothing, XCB_IM_PreeditPosition | XCB_IM_StatusNone,
        XCB_IM_PreeditNothing | XCB_IM_StatusNothing, XCB_IM_PreeditNothing | XCB_IM_StatusNone,
        XCB_IM_PreeditNone | XCB_IM_StatusNone,
    };
    const uint32_t many = sizeof(want) / sizeof(want[0]);
    uint32_t best = many;
    if (r && r->im_attribute_returned.size > 0u && r->im_attribute_returned.items[0].value) {
        // The library exports no reader for this list: a 16-bit count, 16 unused bits, 32 bits for each style.
        const xcb_im_ximattribute_fr_t *v = &r->im_attribute_returned.items[0];
        uint16_t count = 0u;
        if (v->value_length >= 4u) memcpy(&count, v->value, sizeof(count));
        for (uint32_t i = 0u; i < count && 8u + i * 4u <= v->value_length; i++) {
            uint32_t style;
            memcpy(&style, v->value + 4u + i * 4u, sizeof(style));
            for (uint32_t k = 0u; k < best; k++) if (style == want[k]) best = k;
        }
    }
    // Every server should know PreeditNothing, so it is the guess when the answer names none of ours.
    ((LinuxShell *)d)->xim->style = best < many ? want[best] : want[4];
}

static void br_xim_open(LinuxShell *s) {
    BrXim *x = s->xim;
    static const xcb_xim_im_callback cb = { .set_event_mask = br_xim_mask, .forward_event = br_xim_back,
        .commit_string = br_xim_commit, .preedit_draw = br_xim_draw, .preedit_done = br_xim_done, .disconnected = br_xim_gone };
    x->mask = XCB_EVENT_MASK_KEY_PRESS | XCB_EVENT_MASK_KEY_RELEASE;
    x->im = xcb_xim_create(s->xcb, x->screen, NULL);
    if (!x->im) return;
    xcb_xim_set_im_callback(x->im, &cb, s);
    xcb_xim_set_use_compound_text(x->im, true); xcb_xim_set_use_utf8_string(x->im, true);
    // No auto_connect: version 1.0.6 frees its trigger keys twice when it connects again by itself.
    (void)xcb_xim_open(x->im, br_xim_opened, false, s);
}
// Drops the connection but keeps the caret and every key that was not sent yet.
static void br_xim_drop(LinuxShell *s) {
    BrXim *x = s->xim;
    if (x->im) {
        // The library closed a lost connection itself. Closing twice frees twice (see above), also
        // after an error while opening, which it does not report. So close only an open one.
        if (x->open && !x->lost) {
            if (x->ready) (void)xcb_xim_destroy_ic(x->im, x->ic, NULL, NULL);
            xcb_xim_close(x->im);
        }
        xcb_xim_destroy(x->im);
    }
    xcb_key_press_event_t e;
    while (br_keys_pop(&x->held, &e)) (void)br_keys_push(&x->back, &e);
    *x = (BrXim){ .screen = x->screen, .servers = x->servers, .cur = x->cur, .held = x->held, .back = x->back };
}

static int16_t br_xim_px(float v) { return !(v > -32768.0f) ? INT16_MIN : v > 32767.0f ? INT16_MAX : (int16_t)v; }

// Brings the server up to date. Runs only outside of its callbacks.
static void br_xim_settle(LinuxShell *s) {
    BrXim *x = s->xim;
    if (!x) return;
    if (x->lost) {
        br_xim_drop(s);
        br_xim_preedit(s, 0u, UINT32_MAX, NULL, 0u, 0u);
        br_xim_open(s); // another server may have taken over already
    }
    if (!x->im || !x->open) return;
    if (!x->asked) {
        x->asked = true;
        if (!xcb_xim_get_im_values(x->im, br_xim_styles, s, XCB_XIM_XNQueryInputStyle, NULL)) br_xim_styles(x->im, NULL, s);
    }
    if (x->style != 0u && !x->made) {
        x->made = true;
        (void)xcb_xim_create_ic(x->im, br_xim_ic, s, XCB_XIM_XNInputStyle, &x->style,
            XCB_XIM_XNClientWindow, &s->xwin, XCB_XIM_XNFocusWindow, &s->xwin, NULL);
    }
    if (!x->ready) return;
    bool on = x->cur.active != 0u && s->focused;
    if (on != x->focused) {
        if (on) xcb_xim_set_ic_focus(x->im, x->ic); else xcb_xim_unset_ic_focus(x->im, x->ic);
        x->focused = on;
    }
    if (x->busy) return;
    // The library sends nothing while a request waits for its answer, and does not go on by itself
    // after it. So the keys wait here.
    xcb_key_press_event_t e;
    while (br_keys_pop(&x->held, &e)) if (!xcb_xim_forward_event(x->im, x->ic, &e)) (void)br_keys_push(&x->back, &e);
    if (on && (x->style & (XCB_IM_PreeditCallbacks | XCB_IM_PreeditPosition)) != 0u) {
        float k = effective_scale(s);
        xcb_point_t p = { .x = br_xim_px(x->cur.x * k), .y = br_xim_px((x->cur.y + x->cur.h) * k) };
        if (x->spot_sent && p.x == x->spot.x && p.y == x->spot.y) return;
        x->spot = p; x->spot_sent = true;
        xcb_xim_nested_list l = xcb_xim_create_nested_list(x->im, XCB_XIM_XNSpotLocation, &p, NULL);
        if (!l.data) return;
        x->busy = true;
        if (!xcb_xim_set_ic_values(x->im, x->ic, br_xim_placed, s, XCB_XIM_XNPreeditAttributes, &l, NULL)) x->busy = false;
        free(l.data);
    }
}

static void br_xim_start(LinuxShell *s, int screen) {
    s->xim = calloc(1, sizeof(BrXim));
    if (!s->xim) return;
    xcb_compound_text_init();
    s->xim->screen = screen;
    br_xim_open(s);
    s->xim->servers = intern(s->xcb, "XIM_SERVERS");
}
static void br_xim_stop(LinuxShell *s) {
    if (!s->xim) return;
    br_xim_drop(s);
    free(s->xim->held.at); free(s->xim->back.at); free(s->xim);
    s->xim = NULL;
}
UI_LINUX_INTERNAL uint64_t br_xim_cursor(LinuxShell *s, UiImeCursor c) {
    if (!s->xim) return 0u;
    s->xim->cur = c;
    br_xim_settle(s);
    return 1u;
}

// The next event for the window: first keys the input method gave back, then the server's.
static xcb_generic_event_t *br_xim_next(LinuxShell *s) {
    BrXim *x = s->xim;
    if (!x) return xcb_poll_for_event(s->xcb);
    for (;;) {
        br_xim_settle(s);
        if (x->back.from != x->back.to) {
            xcb_generic_event_t *ev = calloc(1, sizeof(*ev));
            if (!ev) return NULL;
            xcb_key_press_event_t e;
            (void)br_keys_pop(&x->back, &e);
            e.response_type &= 0x7Fu;
            memcpy(ev, &e, sizeof(e));
            return ev;
        }
        xcb_generic_event_t *ev = xcb_poll_for_event(s->xcb);
        if (!ev || !x->im) return ev;
        uint8_t t = ev->response_type & 0x7Fu;
        // An input method started. ui reads the other changes of the root window itself.
        if (t == XCB_PROPERTY_NOTIFY && x->servers != XCB_ATOM_NONE) {
            const xcb_property_notify_event_t *pn = (const xcb_property_notify_event_t *)ev;
            if (pn->window == s->xroot && pn->atom == x->servers) {
                if (!x->ready) { br_xim_drop(s); br_xim_open(s); }
                free(ev);
                continue;
            }
        }
        if (xcb_xim_filter_event(x->im, ev)) { free(ev); continue; }
        bool wanted = (t == XCB_KEY_PRESS && (x->mask & XCB_EVENT_MASK_KEY_PRESS) != 0u)
                   || (t == XCB_KEY_RELEASE && (x->mask & XCB_EVENT_MASK_KEY_RELEASE) != 0u);
        if (wanted && x->ready && x->focused) {
            xcb_key_press_event_t *e = (xcb_key_press_event_t *)ev;
            if (x->busy ? br_keys_push(&x->held, e) : xcb_xim_forward_event(x->im, x->ic, e)) { free(ev); continue; }
        }
        return ev;
    }
}
#else
// Built without libxcb-imdkit: keys and dead keys work, input methods do not.
static void br_xim_start(LinuxShell *s, int screen) { (void)s; (void)screen; }
static void br_xim_stop(LinuxShell *s) { (void)s; }
static xcb_generic_event_t *br_xim_next(LinuxShell *s) { return xcb_poll_for_event(s->xcb); }
#if UI_LINUX_HAS_TEXT_INPUT
UI_LINUX_INTERNAL uint64_t br_xim_cursor(LinuxShell *s, UiImeCursor c) { (void)s; (void)c; return 0u; }
#endif
#endif

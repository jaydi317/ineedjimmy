#!/usr/bin/env python3
"""
Excell Sports Chiropractic (r14f) — Foolproof 1-Command Pricing Updater
Run this ONLY AFTER Dr. Marcus McCray confirms the exact dollar prices for:
  --allcore     AllCore360 per-session price (e.g. 65)
  --rehab       Exercise Rehabilitation per-session price (e.g. 65)
  --myofascial  Myofascial Release per-session price (e.g. 65)

Usage:
  python3 03-scripts/apply-doc-prices.py --site ./01-site-production --allcore 65 --rehab 65 --myofascial 65 --rebuild-zip ./04-ready-to-upload-zip/excell-r14f-production.zip

You may pass 1, 2, or all 3 flags. Unpassed services stay untouched (no guessing!).
Automatically calculates exact 10% monthly member pricing and updates all HTML pages,
chips, meta descriptions, assets/truth.js, assets/faq.json, and assets/faq.js.
"""
import argparse, json, os, re, zipfile

def fmt_money(val: float) -> str:
    if abs(val - round(val)) < 1e-6:
        return f"${int(round(val))}"
    return f"${val:.2f}"

def member_price(val: float) -> str:
    return fmt_money(round(val * 0.90, 2))

def replace_tag_inner(html: str, slot: str, new_inner: str) -> str:
    pat = re.compile(rf'(<([a-z0-9]+)\b[^>]*\bdata-price-slot="{re.escape(slot)}"[^>]*>).*?(</\2>)', re.S | re.I)
    return pat.sub(lambda m: m.group(1) + new_inner + m.group(3), html)

def rw(path: str, fn):
    orig = open(path, encoding="utf-8").read()
    new = fn(orig)
    if new != orig:
        open(path, "w", encoding="utf-8").write(new)
        print(f"  [UPDATED] {path}")

def build_zip(site_dir: str, zip_out: str):
    os.makedirs(os.path.dirname(os.path.abspath(zip_out)), exist_ok=True)
    count = 0
    with zipfile.ZipFile(zip_out, "w", zipfile.ZIP_DEFLATED) as zf:
        for dp, dn, fn in os.walk(site_dir):
            dn[:] = sorted(d for d in dn if not d.startswith(".") or d == ".well-known")
            for f in sorted(fn):
                if f == ".DS_Store":
                    continue
                full = os.path.join(dp, f)
                arc = os.path.relpath(full, site_dir)
                zf.write(full, arc)
                count += 1
    print(f"  [ZIP BUILT] {zip_out} ({count} files, {os.path.getsize(zip_out):,} bytes)")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default="./01-site-production", help="Path to site-production folder")
    ap.add_argument("--allcore", type=float, default=None, help="Confirmed AllCore360 per-session price")
    ap.add_argument("--rehab", type=float, default=None, help="Confirmed Exercise Rehabilitation per-session price")
    ap.add_argument("--myofascial", type=float, default=None, help="Confirmed Myofascial Release per-session price")
    ap.add_argument("--rebuild-zip", default=None, help="Optional output path for rebuilt production zip")
    args = ap.parse_args()

    site = os.path.abspath(args.site)
    if not os.path.isdir(site):
        raise SystemExit(f"Site directory not found: {site}")

    if args.allcore is not None:
        p, m = fmt_money(args.allcore), member_price(args.allcore)
        print(f"Applying AllCore360 confirmed price: {p} (Members: {m}, 10% off)")
        rw(os.path.join(site, "index.html"), lambda h: replace_tag_inner(
            replace_tag_inner(h, "allcore-std", p),
            "allcore-mem", f"Members: {m} (10% off)"
        ))
        rw(os.path.join(site, "services/index.html"), lambda h: replace_tag_inner(
            replace_tag_inner(h, "allcore-std", p),
            "allcore-mem", f"Members: {m} (10% off)"
        ).replace("AllCore360, HEIT ($65)", f"AllCore360 ({p}), HEIT ($65)"))
        def patch_ac_page(h):
            h = replace_tag_inner(h, "allcore-hero-fact", f"<b>{p}</b><span>per session</span>")
            h = replace_tag_inner(
                h, "allcore-cost-box",
                f'<h2 class="h3">What it costs</h2><p class="big5"><b>{p}</b> <span>per session</span></p>'
                f'<ul class="dec-price"><li>Monthly members pay <b>{m}</b> (10% off).</li>'
                f'<li>Booking online? Book only the AllCore360 session: your adjustment fits inside that session\'s time.</li>'
                f'<li>New here? Your first exam ($150) + adjustment ($75) comes first.</li></ul>'
            )
            h = replace_tag_inner(
                h, "allcore-xprice",
                f'{p} per session ({m} for monthly members, 10% off). First visit typically <strong>$225</strong>.'
            )
            return h
        rw(os.path.join(site, "services/allcore-360/index.html"), patch_ac_page)
        for chip_page in ["conditions/low-back-pain/index.html", "conditions/sports-injuries/index.html", "services/hyperbaric-oxygen-therapy/index.html"]:
            fp = os.path.join(site, chip_page)
            if os.path.exists(fp):
                rw(fp, lambda h: h.replace(">AllCore360 core training</a>", f">AllCore360 core training ({p})</a>").replace(">AllCore360</a>", f">AllCore360 ({p})</a>").replace("or AllCore360 core training.", f"or AllCore360 core training ({p})."))

    if args.rehab is not None:
        p, m = fmt_money(args.rehab), member_price(args.rehab)
        print(f"Applying Exercise Rehabilitation confirmed price: {p} (Members: {m}, 10% off)")
        rw(os.path.join(site, "services/index.html"), lambda h: replace_tag_inner(h, "rehab-hub", f"· {p}"))
        def patch_rehab(h):
            h = replace_tag_inner(h, "rehab-detail", f"Exercise rehabilitation session: <b>{p}</b> ({m} for monthly members, 10% off).")
            h = replace_tag_inner(h, "rehab-xprice", f"Exercise rehab: <strong>{p}</strong> ({m} for monthly members). First visit typically <strong>$225</strong>.")
            return h
        rw(os.path.join(site, "services/exercise-rehabilitation/index.html"), patch_rehab)
        rw(os.path.join(site, "services/allcore-360/index.html"), lambda h: h.replace(">Exercise Rehab</a>", f">Exercise Rehab ({p})</a>"))

    if args.myofascial is not None:
        p, m = fmt_money(args.myofascial), member_price(args.myofascial)
        print(f"Applying Myofascial Release confirmed price: {p} (Members: {m}, 10% off)")
        rw(os.path.join(site, "services/index.html"), lambda h: replace_tag_inner(h, "myofascial-hub", f"· {p}"))
        def patch_myo(h):
            h = replace_tag_inner(h, "myofascial-detail", f"Myofascial release session: <b>{p}</b> ({m} for monthly members, 10% off).")
            h = replace_tag_inner(h, "myofascial-xprice", f"Myofascial release: <strong>{p}</strong> ({m} for monthly members). First visit typically <strong>$225</strong>.")
            return h
        rw(os.path.join(site, "services/myofascial-release/index.html"), patch_myo)
        rw(os.path.join(site, "conditions/elbow-pain/index.html"), lambda h: h.replace(">Myofascial release</a>", f">Myofascial release ({p})</a>"))

    # Sync assets/faq.json + assets/faq.js
    faq_json_p = os.path.join(site, "assets/faq.json")
    faq_js_p = os.path.join(site, "assets/faq.js")
    if os.path.exists(faq_json_p):
        faq_data = json.load(open(faq_json_p, encoding="utf-8"))
        entries = faq_data.get("entries", faq_data) if isinstance(faq_data, dict) else faq_data
        for e in entries:
            if e.get("id") == "allcore" and args.allcore is not None:
                p, m = fmt_money(args.allcore), member_price(args.allcore)
                e["a"] = f"AllCore360 is seated, zero-impact 360-degree isometric core stabilization training ({p} per session; {m} for monthly members, 10% off). Booking online? Book only the AllCore360 session: your adjustment fits inside that session's time. Or call Debby at (317) 661-3478."
            if e.get("id") == "returning-recovery" and args.allcore is not None:
                p, m = fmt_money(args.allcore), member_price(args.allcore)
                e["a"] = e["a"].replace("or AllCore360 online?", f"or AllCore360 ({p}; {m} for members) online?")
        if isinstance(faq_data, dict):
            faq_data["entries"] = entries
        open(faq_json_p, "w", encoding="utf-8").write(json.dumps(faq_data, indent=2, ensure_ascii=False) + "\n")
        orig_js = open(faq_js_p, encoding="utf-8").read()
        prefix = orig_js[:orig_js.find("{")]
        open(faq_js_p, "w", encoding="utf-8").write(prefix + json.dumps(faq_data, ensure_ascii=False) + ";\n")
        print("  [UPDATED] assets/faq.json and assets/faq.js")

    if args.rebuild_zip:
        build_zip(site, args.rebuild_zip)

    print("DONE!")

if __name__ == "__main__":
    main()

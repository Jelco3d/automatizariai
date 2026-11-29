# Blog mai rapid

## Ce am găsit
- Lista de articole apare abia după ce browserul descarcă tot site-ul și apoi cere articolele din baza de date (două așteptări una după alta).
- Copertele articolelor sunt imagini PNG de ~600 KB fiecare, afișate la doar 96–160 px lățime. Pe mobil, asta înseamnă câțiva MB descărcați pentru miniaturi.
- Diagnosticul exact (ce durează cel mai mult pe telefon) îl confirm cu un test de viteză înainte de modificări.

## Ce voi face
1. Test de viteză pe mobil pentru `/blog` (înainte), pentru comparație.
2. Miniaturi mici: versiuni WebP de ~320 px ale copertelor din `public/blog/` (originalele PNG rămân neatinse pentru articole/Google). Pentru copertele din stocare, folosesc redimensionarea la cerere a imaginilor, cu revenire la original dacă nu e disponibilă.
3. Lista de articole apare imediat: textul articolelor (titlu, rezumat, dată) e deja trimis în HTML-ul inițial de server; React îl va prelua din pagină în loc să afișeze un schelet gol până răspunde baza de date, apoi se actualizează în fundal.
4. Cererea către baza de date pornește mai devreme (în paralel cu încărcarea paginii), cu doar câmpurile necesare.
5. Test de viteză după, cu aceleași setări, și raport înainte/după.

## Ce nu se schimbă
Designul, textele, linkul Calendly, articolele, sitemap-ul, canonical-urile și pagina 404.

## Detalii tehnice
- `BlogContent.tsx`: dimensiuni `width/height` pe `<img>`, `decoding="async"`, `srcset` cu miniatura; date inițiale citite din conținutul prerandat de `middleware.ts` (JSON inline marcat) ca valoare inițială a stării.
- `middleware.ts` pentru `/blog`: adaugă un bloc `<script type="application/json" id="blog-list-data">` cu câmpurile listei.
- Preîncărcare a chunk-ului paginii Blog și a cererii REST.

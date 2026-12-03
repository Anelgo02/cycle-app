# Architettura & Privacy-by-Design (MVP)

## Principi Guida
1. **Separazione dei dati clinici/privati**: `cycle_logs`, sintomi e `diary_entries` sono rigorosamente *owner-only* tramite PostgreSQL RLS (`auth.uid() = user_id` + `FORCE ROW LEVEL SECURITY`). Nessuna query social o pubblica legge queste tabelle.
2. **Privacy by Default**: ogni nuovo profilo nasce con `default_visibility = 'private'` e `community_opt_in = false`.
3. **Proiezioni minime per le Cerchie**: quando un'utente sceglie di condividere il proprio stato con una cerchia ristretta, il backend espone solo una proiezione esplicita e revocabile (es. fase corrente e bisogno di supporto), mai le date cliniche o il diario.
4. **Anonimato strutturale in Community**: i post anonimi basati sulla fase non espongono `user_id` verso i client (`SELECT` su vista/funzione filtrata senza colonna autore), evitando correlazioni tra post diversi della stessa persona.
5. **Design non tossico**: nessuna metrica competitiva, nessun contatore pubblico di like o classifiche; solo reazioni empatiche qualitative.

## Roadmap a Vertical Slices
- **Slice 0 (corrente)**: Scaffolding Expo Router + TypeScript strict + NativeWind + Jest/RNTL, schema Supabase privacy-by-default (`profiles`, `cycle_logs`), Cycle Domain Engine puro con unit test.
- **Slice 1**: Supabase Auth + Onboarding Privacy-First + Repository contratto/offline per profili.
- **Slice 2**: Tracking Ciclo & Diario Privato (`diary_entries`, sintomi, UI calendario/diario).
- **Slice 3**: Goal sincronizzati con le fasi del ciclo (adattamento gentile basato su energia/fase).
- **Slice 4**: Cerchie ristrette & amiche invitate (inviti revocabili, proiezione selettiva, reazioni empatiche, **cuore di supporto** quando un'amica condivide la fase mestruale con notifica e animazione cuore dedicata per chi lo riceve, senza contatori pubblici).
- **Slice 5**: Community anonima basata sulle fasi (pseudonimi effimeri, segnalazione, reazioni non tossiche).

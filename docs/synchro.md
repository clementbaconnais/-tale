# Synchronisation du carnet (préparée, désactivée)

Le code est dans `src/js/061z-synchronisation.js`. Il ne fait rien tant que `SYNC_CFG.url` est vide.

## Activer avec Supabase

1. Créer un projet sur supabase.com (offre gratuite pour démarrer).
2. Dans l'éditeur SQL, exécuter :

```sql
create table public.etale_data (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.etale_data enable row level security;
create policy "chacun ses données" on public.etale_data
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

3. Authentication › URL configuration : ajouter l'adresse du site comme URL de redirection.
4. Copier l'URL du projet et la clé publique (`anon`) dans `SYNC_CFG`, puis reconstruire (`python3 tools/build.py`).
5. Reste à ajouter l'écran « Mon compte » (e-mail → lien de connexion → bouton Synchroniser).

Limites : les photos (prises, leurres) restent dans l'appareil ; il faudra Supabase Storage pour elles.
La fusion garde, pour chaque élément du carnet, la version la plus récente (même identifiant).

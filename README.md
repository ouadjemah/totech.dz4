# TOTECH.DZ — Boutique Accessoires Phone & PC (Algérie)

Site e-commerce complet créé pour la page Instagram **@totech.dz** (et Facebook **Totech Dz**).

## Fonctionnalités incluses

- **Identité visuelle fidèle à @totech.dz** : logo vectoriel officiel TOTECH.DZ, palette bordeaux & studio blanc, section *À la une (Highlights)* inspirée du profil Instagram.
- **Catalogue Phone & PC** : filtrage par appareil (*Téléphone*, *PC & Setup*), catégories (*Téléphone*, *PC & Setup*, *Audio*, *Charge & Câbles*, *Protection*), promos fin d’année, recherche instantanée, tri, favoris et fiche produit rapide (*Aperçu rapide*).
- **Livraison 58 Wilayas & Universités d’Alger (0 DA)** :
  - Calculateur dynamique pour les **58 wilayas** (tarifs *Stop Desk* et *À Domicile* + délais estimés).
  - Livraison **100 % gratuite (0 DA)** sélectionnable pour la Wilaya **16 - Alger** vers les pôles universitaires (USTHB Bab Ezzouar, Fac Centrale, Bouzaréah, Dely Ibrahim, Ben Aknoun, ENP El Harrach, ENS Kouba, Sidi Abdellah, Caroubier / El Biar).
- **Panier & Checkout complet (Paiement à la livraison)** :
  - Codes promo (`FINANNEE` -15%, `TOTECH10` -10%, `ETUDIANT` -200 DA).
  - Validation numéro algérien (`05` / `06` / `07`), création de commande persistante en base (`server/data/db.json`), reçu imprimable avec référence `TT-2026-XXXX`.
  - Option **« Commander par message Instagram »** générant automatiquement le récapitulatif prêt à coller en DM à `@totech.dz`.
- **Suivi de commande & Avis clients (`Feed Back`)** :
  - Recherche par référence (ex. `TT-2026-1001`) + téléphone avec barre de progression en 4 étapes.
  - Mur d’avis vérifiés et formulaire pour laisser un avis client.
- **Espace Gérant (`PIN : 2026`)** :
  - Statistiques de chiffre d’affaires, gestion des statuts de commandes, ajout/édition/suppression de produits et stocks, et mise à jour des tarifs des 58 wilayas.

## Démarrage

```bash
npm install
npm run build
npm start
```

Le serveur démarre sur `http://localhost:3001` (API + interface web complète).
Pour le développement avec rechargement à chaud :

```bash
npm run dev
```

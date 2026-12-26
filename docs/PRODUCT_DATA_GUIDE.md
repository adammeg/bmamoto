# Gestion des données produits

Les produits sont définis dans `src/data/motorcycles.ts`.

Chaque spécification possède un statut :

- `approved` : publiée.
- `provisional` : à confirmer avant utilisation commerciale.
- `missing` : absent.

Seules les données approuvées doivent être supprimées du statut provisoire avant mise en production.

Ajouter un modèle nécessite :

1. Ajouter une entrée typée dans `motorcycles.ts`.
2. Ajouter les images officielles dans `public/images/<slug>/`.
3. Ajouter uniquement les couleurs avec leurs photographies officielles.
4. Ajouter les spécifications approuvées.
5. Mettre à jour le catalogue via les helpers existants.

## BMA TDM+ 125

Les photos et équipements actuellement publiés pour le TDM+ proviennent des publications officielles de BMA Motos :

- [Présentation du scooter et du freinage CBS](https://www.facebook.com/61575947168283/posts/bma-tdm-prenez-la-route-avec-style-envie-dallier-%C3%A9l%C3%A9gance-confort-et-s%C3%A9curit%C3%A9-d%C3%A9/122193859238864905/)
- [Caractéristiques annoncées du TDM+ 125](https://www.facebook.com/permalink.php?story_fbid=pfbid02s1e5SFAQK5RGPd8fPZAKZSdfHsBWJE8bzBG5Y1icAVodcpdqrggYC2ZZUckKQ6hol&id=61575947168283)

Ces publications confirment la cylindrée, le freinage double disque avec CBS, l'éclairage LED, le tableau de bord digital et la prise USB à charge rapide. Les autres valeurs techniques restent à confirmer; ne pas les compléter à partir de fiches tierces non vérifiées.

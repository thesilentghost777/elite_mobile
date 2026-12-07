# Publication OTA Elite Mobile

Ce dossier est la source de publication OTA d'Elite Mobile. Les OTA sont gérés par Expo EAS Update, projet `48a15f0b-57be-459a-a317-a8ed2b128b46`, et les builds de production écoutent le canal `production`.

## Règle de sécurité

Une OTA ne doit contenir que du JavaScript/TypeScript, des images, des polices et d'autres assets. Ne pas publier une OTA si la modification concerne une dépendance native, les plugins Expo, Firebase natif, les permissions, `ios/`, `android/`, le bundle identifier/package name, ou une configuration native : créer alors un build EAS et le soumettre aux stores.

## Runtime et compatibilité

`app.json` utilise `runtimeVersion.policy: appVersion`. Une OTA est livrée seulement aux applications qui ont exactement le même runtime.

- Le build iOS Store actuellement connu est en runtime `1.0.1` : les OTA iOS doivent donc être publiées avec `expo.version: 1.0.1` jusqu'au prochain build iOS.
- Les builds Android installés peuvent être en `1.0.0`. Ne jamais publier `--platform all` tant que les runtimes iOS et Android diffèrent.
- Avant toute publication, exécuter `npx expo config --json` et vérifier `runtimeVersion`, `updates.url`, le projectId EAS et les identifiants d'application officiels.

## Procédure OTA iOS actuelle

Depuis `elite_mobile`, après une vérification fonctionnelle :

```powershell
npx eas-cli@latest update --channel production --platform ios --message "Description courte du correctif"
npx eas-cli@latest update:list --branch production --platform ios --runtime-version 1.0.1
```

Ne publier qu'après avoir vérifié que le résultat indique `branch: production`, `platform: ios` et `runtimeVersion: 1.0.1`.

## Android et prochains builds

Publier Android séparément avec le runtime de son build installé. Après un nouveau build Store, mettre à jour `expo.version` pour ce build, puis publier les OTA de chaque plateforme avec ce runtime. Lorsque les deux plateformes ont à nouveau le même runtime, `--platform all` est autorisé.

## Contrôles obligatoires

1. Ne pas modifier ni réinitialiser les changements locaux existants.
2. Vérifier que le canal de build est `production` (`eas.json`).
3. Utiliser `--channel production` plutôt qu'une branche Git implicite.
4. Tester sur un iPhone réel : fermer/réouvrir l'app connectée, accepter le redémarrage proposé par `useOTAUpdate`.
5. Consigner dans le message EAS ce qui a été publié et le runtime visé.

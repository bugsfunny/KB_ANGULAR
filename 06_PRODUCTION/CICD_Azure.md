# CI/CD Azure - Angular + .NET

> Objectif: Build, test, pack et déployer sur Azure App Service avec GitHub Actions

---

## Architecture de déploiement

- Monorepo: client Angular + API .NET
- Prod: l'API sert l'app Angular (wwwroot)
- Db: Azure SQL (migrations EF au démarrage)

---

## Secrets requis (GitHub → Settings → Secrets and variables → Actions)

- AZURE_WEBAPP_NAME: Nom de l'App Service
- AZURE_PUBLISH_PROFILE: Publish profile XML (App Service → Get publish profile)
- TOKEN_KEY: Clé JWT (>= 64 chars)
- CONNECTION_STRING: Chaîne de connexion Azure SQL
- CLOUDINARY_* (si utilisé): CloudName, ApiKey, ApiSecret

---

## Workflow GitHub Actions

```yaml
name: CI-CD

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install Angular deps
        working-directory: client
        run: |
          npm ci
          npm run build -- --configuration=production

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '9.0.x'

      - name: Publish API (copy SPA to wwwroot)
        run: |
          rm -rf API/wwwroot
          mkdir -p API/wwwroot
          cp -r client/dist/* API/wwwroot/
          dotnet restore API/API.csproj
          dotnet publish API/API.csproj -c Release -o publish

      - name: Inject appsettings (production)
        run: |
          cat > publish/appsettings.Production.json <<'JSON'
          {
            "ConnectionStrings": { "DefaultConnection": "${{ secrets.CONNECTION_STRING }}" },
            "TokenKey": "${{ secrets.TOKEN_KEY }}",
            "CloudinarySettings": {
              "CloudName": "${{ secrets.CLOUDINARY_CLOUDNAME }}",
              "ApiKey": "${{ secrets.CLOUDINARY_APIKEY }}",
              "ApiSecret": "${{ secrets.CLOUDINARY_APISECRET }}"
            },
            "Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning" } }
          }
          JSON

      - name: Deploy to Azure WebApp
        uses: azure/webapps-deploy@v3
        with:
          app-name: ${{ secrets.AZURE_WEBAPP_NAME }}
          publish-profile: ${{ secrets.AZURE_PUBLISH_PROFILE }}
          package: publish
```

---

## Tests & Qualité

- Ajouter `npm test -- --watch=false --browsers=ChromeHeadless` (si Karma/Jasmine)
- Ajouter `dotnet test` pour tests backend
- Couvrir au moins 80%

---

## Rollback

- Garder les versions publiées (Azure → Deployment Center)
- Revenir à la précédente en 1 clic

---

## Checklist
- [ ] Secrets créés
- [ ] Build Angular OK
- [ ] Publish .NET OK
- [ ] appsettings.Production.json injecté
- [ ] Déploiement OK
- [ ] Migration DB au démarrage

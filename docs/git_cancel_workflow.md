git_cancel_workflow

- Étape 1 — Vérifier l'état actuel
    git status

- Étape 2 — Vérifier les remotes
    git remote -v

- Étape 3 — Vérifier la branche
    git branch


- Étape 4 — Vérifier l'historique
git log --oneline --decorate --graph -10


- Annuler toutes les modifications non validées 
git restore .
ou 
git checkout -- .

- Si tu veux enlever les fichiers ajoutées avec git add 
    git restore --staged .


- Supprimer le dernier commit (non poussée)

    Conserver les modifications : git reset --soft HEAD~1

    Supprimer le commit mais garder les fichiers modifiés : git reset HEAD~1

    Supprimer complètement le commit et les modifications : git reset --hard HEAD~1

Suites des commandes normales dans ce cas : 

    git status
    git remote -v
    git branch
    git log --oneline --decorate --graph -10


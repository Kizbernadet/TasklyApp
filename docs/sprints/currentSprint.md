🟢 Priorité 1 : Les actions individuelles critiques (La base du cycle de vie)
Sans ces trois actions, ton application n'est pas dynamique. Elles agissent directement sur ta base de données via l'API et sont indispensables pour que l'utilisateur puisse interagir au quotidien.

1. Le Changement de statut (Checkbox) : * Pourquoi en premier ? Tu as déjà l'input checked et le sélecteur peer prêts dans ton HTML. C'est l'interaction la plus simple à lier à un PATCH sur ton API pour mettre à jour la propriété status: "completed".

2. La Suppression (DELETE) :

Pourquoi ensuite ? Techniquement très simple. Tu cliques sur la poubelle, tu récupères le data-id, tu envoies la requête DELETE à l'API et tu retires la carte du DOM (ou tu relances tryFetchTasks). Cela valide que ton architecture réagit bien aux suppressions.

3. La Création (POST) :

Pourquoi ici ? Pour pouvoir trier ou filtrer par la suite, il faut pouvoir générer de la donnée facilement via un formulaire ou une modale de création.

🟡 Priorité 2 : Les actions globales de confort (L'organisation du State)
Une fois que tu sais créer, modifier et supprimer une tâche individuellement, tu vas te retrouver avec beaucoup de données à l'écran. C'est le moment d'organiser ton State Filtré (filteredTasks).

4. Le Filtrage (Par Statut ou Catégorie) :

Pourquoi ? C'est l'étape logique dès que la liste s'allonge. Tu vas créer des boutons en haut de ton écran ("À faire", "Terminées", "Travail") pour manipuler filteredTasks et rafraîchir l'affichage sans refaire d'appels API.

5. La Recherche textuelle (Search bar) :

Pourquoi ? Elle utilise exactement le même mécanisme que le filtrage. Tu écoutes le clavier de l'utilisateur et tu filtres le tableau selon si le title contient les lettres tapées.

6. Le Tri (Chronologique ou par Priorité) :

Pourquoi ? Un peu plus technique car il demande d'utiliser la méthode .sort() en JavaScript sur les dates ISO ou sur une échelle de valeurs (high > medium > low), mais crucial pour la clarté de l'interface.

🔵 Priorité 3 : Les actions avancées (L'expérience utilisateur premium)
Ce sont les finitions qui demandent souvent des formulaires complets ou des cinématiques plus lourdes.

7. La Modification complète (PUT / PATCH) via Formulaire :

Pourquoi en dernier dans l'individuel ? Elle demande de créer une interface d'édition (souvent une modale), d'y pré-remplir les données actuelles de la tâche, de capter les changements, puis d'envoyer la mise à jour. C'est l'action individuelle la plus lourde.

8. La Consultation des Détails (Read unitaire) :

Pourquoi ? Si ton application affiche déjà le titre, la catégorie et la date sur la carte, cette action ne sert que si tu as des champs très longs (comme de longues notes de description) à afficher dans une grande modale dédiée.

9. Les Actions groupées (Bulk actions) :

Pourquoi en tout dernier ? C'est du bonus pour les utilisateurs avancés (ex: un bouton "Supprimer toutes les tâches terminées"). Cela demande de boucler sur plusieurs requêtes ou d'avoir une route API spécifique.
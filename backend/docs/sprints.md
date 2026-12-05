
- Faire l'état des lieux du projet pour voir son état actuel 
- Tester les differentes routes au coté backend - BDD avec Postman API
- Ensuite les tests FRONT - BACK avec des appels API 


==== TEST ===
- Lancement du serveur avec la route api/test
- Connexion à un compte existante | Authentification , Login 
- Inscription ou l'ajout de nouveau compte | Sign Up , BDD
- 


==== Authentification =====

- Tester sur des données correctes pour un compte existant | Route : auth/login | Resultat Attendu : Succes | Resultat Obtenu : Succes 
- Tester sur des données pour un compte existant | Route : auth/login | Resultat Attendu : Succes | Resultat Obtenu : Succes 
- Tester sur des données d'un compte existant avec ces données eronnées 
    Modifications : Récupérer les données pour mieux gérer le retour du Account pour la gestion des 401 " gérer le cas où le compte n'existe pas 
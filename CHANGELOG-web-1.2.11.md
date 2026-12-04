# SharkGPT Web v1.2.11 N

- Passage des messages directement a Transformers.js, qui applique le format propre au modele ; lecture des sorties texte et conversation.
- Une reponse vide est une erreur : reservation liberee, aucun debit, aucune fausse reponse en historique.
- Temperature factuelle reduite ; fiction avec echantillonnage.
- Pour les statistiques mondiales, nationales ou actuelles detectees, message explicite d'absence de source et lien externe de recherche, sans generation et sans debit. Cela ne constitue pas un moteur de recherche.
- Consignes sur les faits et sources renforcees. Modeles Qwen 0.5B et Gemma 270M inchanges ; leurs limites restent importantes.

Validation : contrôles de politique et de lecture des résultats, puis tests Edge avec moteur simulé pour vérifier les conversations structurées, le débit réel déclaré, la réponse vide sans débit et l'absence de débit sur les statistiques non vérifiables. Modèles réels non exécutés pendant ces tests ; Safari/iPhone physique non testé. Le format Gemma a été comparé aux fichiers du modèle épinglé (chat_template.jinja et generation_config.json).

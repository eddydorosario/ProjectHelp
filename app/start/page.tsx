'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import {
  ArrowRight, ArrowLeft, Check, Globe, Mail, Phone, User, Building2,
  Shield, Send, CircleCheck as CheckCircle2, CircleAlert as AlertCircle,
  Sparkles, MapPin, BookOpen, Languages, Loader2, MapPinned,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Country {
  code: string;
  name: string;
  native_name: string | null;
  default_language: string;
  is_active: boolean;
}

interface Organization {
  id: string;
  name: string;
  country: string;
  language: string;
  is_active: boolean;
}

interface WizardData {
  wizardLanguage: string;
  country: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  organizationName: string;
  role: string;
  adminLanguage: string;
  publicLanguage: string;
}

// ─── i18n for the wizard itself ────────────────────────────────────────────────

const WIZARD_I18N: Record<string, Record<string, any>> = {
  en: {
    welcomeTitle: 'Welcome to Project HELP Europe',
    welcomeSubtitle: 'Choose the language you would like to use during this setup.',
    startTitle: 'Welcome',
    startBody: 'Project HELP helps organisations launch mental wellbeing initiatives safely and professionally. This setup only takes a few minutes.',
    startButton: 'Start',
    countryQuestion: 'Which country are you applying for?',
    aboutYouTitle: 'About you',
    fullName: 'Full name',
    email: 'Email address',
    phone: 'Phone (optional)',
    city: 'City (optional)',
    organization: 'Church / Organisation (optional)',
    roleTitle: 'Your role',
    roleQuestion: 'What is your role?',
    adminLangTitle: 'Admin language',
    adminLangQuestion: 'Which language would you like to use inside the admin?',
    adminLangHint: 'This is independent from the public website language.',
    publicLangTitle: 'Public website language',
    publicLangQuestion: 'Which language should the public website use?',
    publicLangHint: 'Pre-selected from your country. You can change it if needed.',
    reviewTitle: 'Review & Submit',
    reviewSubtitle: 'Please check your details before submitting.',
    timelineTitle: 'What happens next?',
    timelineSteps: [
      'Submit application',
      'Global review',
      'Invitation email',
      'Create your password',
      'Welcome to Project HELP {country}',
    ],
    submitButton: 'Submit Application',
    submitting: 'Submitting…',
    successTitle: 'Thank you!',
    successBody: 'Your application has been received successfully.',
    successNextTitle: 'What happens next?',
    successSteps: [
      'Our Global Team reviews your request.',
      'Once approved you will automatically receive an invitation email.',
      'You create your password.',
      'Your first login starts the onboarding of Project HELP in your country.',
    ],
    backToHome: 'Return to homepage',
    stepLanguage: 'Language',
    stepWelcome: 'Welcome',
    stepCountry: 'Country',
    stepAbout: 'About you',
    stepRole: 'Role',
    stepAdminLang: 'Admin language',
    stepPublicLang: 'Public language',
    stepReview: 'Review',
    next: 'Continue',
    back: 'Back',
    stepProgress: 'Step {n} of {total}',
    selectPlaceholder: 'Select…',
    errRequired: 'Please fill in all required fields.',
    errEmail: 'Please enter a valid email address.',
    errCountry: 'Please select a country.',
    errName: 'Please enter your full name.',
    reviewCountry: 'Country',
    reviewRole: 'Role',
    reviewName: 'Name',
    reviewEmail: 'Email',
    reviewPhone: 'Phone',
    reviewCity: 'City',
    reviewOrg: 'Organisation',
    reviewWizardLang: 'Wizard language',
    reviewAdminLang: 'Admin language',
    reviewPublicLang: 'Public website language',
    roles: {
      country_director: 'Country Director',
      pastor: 'Pastor / Church leader',
      youth_leader: 'Youth leader',
      helper: 'Helper / Volunteer',
      media: 'Media team',
      other: 'Other',
    },
  },
  fr: {
    welcomeTitle: 'Bienvenue sur Project HELP Europe',
    welcomeSubtitle: 'Choisissez la langue que vous souhaitez utiliser pendant cette configuration.',
    startTitle: 'Bienvenue',
    startBody: 'Project HELP aide les organisations à lancer des initiatives de bien-être mental en toute sécurité et de manière professionnelle. Cette configuration ne prend que quelques minutes.',
    startButton: 'Commencer',
    countryQuestion: 'Pour quel pays faites-vous votre demande ?',
    aboutYouTitle: 'À propos de vous',
    fullName: 'Nom complet',
    email: 'Adresse e-mail',
    phone: 'Téléphone (facultatif)',
    city: 'Ville (facultatif)',
    organization: 'Église / Organisation (facultatif)',
    roleTitle: 'Votre rôle',
    roleQuestion: 'Quel est votre rôle ?',
    adminLangTitle: 'Langue d\'administration',
    adminLangQuestion: 'Quelle langue souhaitez-vous utiliser dans l\'administration ?',
    adminLangHint: 'Ceci est indépendant de la langue du site public.',
    publicLangTitle: 'Langue du site public',
    publicLangQuestion: 'Quelle langue le site public devrait-il utiliser ?',
    publicLangHint: 'Pré-sélectionné selon votre pays. Vous pouvez le changer si nécessaire.',
    reviewTitle: 'Vérification & Envoi',
    reviewSubtitle: 'Veuillez vérifier vos informations avant de soumettre.',
    timelineTitle: 'Que se passe-t-il ensuite ?',
    timelineSteps: [
      'Soumettre la demande',
      'Examen global',
      'E-mail d\'invitation',
      'Créer votre mot de passe',
      'Bienvenue sur Project HELP {country}',
    ],
    submitButton: 'Soumettre la demande',
    submitting: 'Envoi…',
    successTitle: 'Merci !',
    successBody: 'Votre demande a été reçue avec succès.',
    successNextTitle: 'Que se passe-t-il ensuite ?',
    successSteps: [
      'Notre équipe globale examine votre demande.',
      'Une fois approuvée, vous recevrez automatiquement un e-mail d\'invitation.',
      'Vous créez votre mot de passe.',
      'Votre première connexion lance l\'onboarding de Project HELP dans votre pays.',
    ],
    backToHome: 'Retour à l\'accueil',
    stepLanguage: 'Langue',
    stepWelcome: 'Bienvenue',
    stepCountry: 'Pays',
    stepAbout: 'À propos',
    stepRole: 'Rôle',
    stepAdminLang: 'Langue admin',
    stepPublicLang: 'Langue publique',
    stepReview: 'Vérification',
    next: 'Continuer',
    back: 'Retour',
    stepProgress: 'Étape {n} sur {total}',
    selectPlaceholder: 'Choisir…',
    errRequired: 'Veuillez remplir tous les champs obligatoires.',
    errEmail: 'Veuillez saisir une adresse e-mail valide.',
    errCountry: 'Veuillez sélectionner un pays.',
    errName: 'Veuillez saisir votre nom complet.',
    reviewCountry: 'Pays',
    reviewRole: 'Rôle',
    reviewName: 'Nom',
    reviewEmail: 'E-mail',
    reviewPhone: 'Téléphone',
    reviewCity: 'Ville',
    reviewOrg: 'Organisation',
    reviewWizardLang: 'Langue de l\'assistant',
    reviewAdminLang: 'Langue d\'administration',
    reviewPublicLang: 'Langue du site public',
    roles: {
      country_director: 'Directeur de pays',
      pastor: 'Pasteur / Dirigeant d\'église',
      youth_leader: 'Responsable de jeunesse',
      helper: 'Aide / Bénévole',
      media: 'Équipe média',
      other: 'Autre',
    },
  },
  pt: {
    welcomeTitle: 'Bem-vindo ao Project HELP Europe',
    welcomeSubtitle: 'Escolha o idioma que gostaria de usar durante esta configuração.',
    startTitle: 'Bem-vindo',
    startBody: 'O Project HELP ajuda as organizações a lançar iniciativas de bem-estar mental de forma segura e profissional. Esta configuração demora apenas alguns minutos.',
    startButton: 'Começar',
    countryQuestion: 'Para que país está a candidatar-se?',
    aboutYouTitle: 'Sobre si',
    fullName: 'Nome completo',
    email: 'Endereço de e-mail',
    phone: 'Telefone (opcional)',
    city: 'Cidade (opcional)',
    organization: 'Igreja / Organização (opcional)',
    roleTitle: 'O seu papel',
    roleQuestion: 'Qual é o seu papel?',
    adminLangTitle: 'Idioma de administração',
    adminLangQuestion: 'Que idioma gostaria de usar na administração?',
    adminLangHint: 'Isto é independente do idioma do site público.',
    publicLangTitle: 'Idioma do site público',
    publicLangQuestion: 'Que idioma o site público deve usar?',
    publicLangHint: 'Pré-selecionado conforme o seu país. Pode alterar se necessário.',
    reviewTitle: 'Revisão & Submissão',
    reviewSubtitle: 'Por favor, verifique os seus dados antes de submeter.',
    timelineTitle: 'O que acontece a seguir?',
    timelineSteps: [
      'Submeter candidatura',
      'Revisão global',
      'E-mail de convite',
      'Criar a sua palavra-passe',
      'Bem-vindo ao Project HELP {country}',
    ],
    submitButton: 'Submeter candidatura',
    submitting: 'A enviar…',
    successTitle: 'Obrigado!',
    successBody: 'A sua candidatura foi recebida com sucesso.',
    successNextTitle: 'O que acontece a seguir?',
    successSteps: [
      'A nossa Equipa Global revê o seu pedido.',
      'Uma vez aprovado, receberá automaticamente um e-mail de convite.',
      'Cria a sua palavra-passe.',
      'O seu primeiro início de sessão inicia o onboarding do Project HELP no seu país.',
    ],
    backToHome: 'Voltar ao início',
    stepLanguage: 'Idioma',
    stepWelcome: 'Bem-vindo',
    stepCountry: 'País',
    stepAbout: 'Sobre si',
    stepRole: 'Papel',
    stepAdminLang: 'Idioma admin',
    stepPublicLang: 'Idioma público',
    stepReview: 'Revisão',
    next: 'Continuar',
    back: 'Voltar',
    stepProgress: 'Passo {n} de {total}',
    selectPlaceholder: 'Escolher…',
    errRequired: 'Por favor, preencha todos os campos obrigatórios.',
    errEmail: 'Por favor, introduza um endereço de e-mail válido.',
    errCountry: 'Por favor, selecione um país.',
    errName: 'Por favor, introduza o seu nome completo.',
    reviewCountry: 'País',
    reviewRole: 'Papel',
    reviewName: 'Nome',
    reviewEmail: 'E-mail',
    reviewPhone: 'Telefone',
    reviewCity: 'Cidade',
    reviewOrg: 'Organização',
    reviewWizardLang: 'Idioma do assistente',
    reviewAdminLang: 'Idioma de administração',
    reviewPublicLang: 'Idioma do site público',
    roles: {
      country_director: 'Diretor de país',
      pastor: 'Pastor / Líder da igreja',
      youth_leader: 'Líder de jovens',
      helper: 'Ajudante / Voluntário',
      media: 'Equipa de média',
      other: 'Outro',
    },
  },
  nl: {
    welcomeTitle: 'Welkom bij Project HELP Europe',
    welcomeSubtitle: 'Kies de taal die je wilt gebruiken tijdens deze setup.',
    startTitle: 'Welkom',
    startBody: 'Project HELP helpt organisaties om initiatieven rond mentaal welzijn veilig en professioneel te lanceren. Deze setup duurt slechts enkele minuten.',
    startButton: 'Start',
    countryQuestion: 'Voor welk land solliciteer je?',
    aboutYouTitle: 'Over jou',
    fullName: 'Volledige naam',
    email: 'E-mailadres',
    phone: 'Telefoon (optioneel)',
    city: 'Stad (optioneel)',
    organization: 'Kerk / Organisatie (optioneel)',
    roleTitle: 'Jouw rol',
    roleQuestion: 'Wat is jouw rol?',
    adminLangTitle: 'Admin taal',
    adminLangQuestion: 'Welke taal wil je gebruiken binnen de admin?',
    adminLangHint: 'Dit is onafhankelijk van de taal van de publieke website.',
    publicLangTitle: 'Publieke website taal',
    publicLangQuestion: 'Welke taal moet de publieke website gebruiken?',
    publicLangHint: 'Vooraf ingevuld op basis van jouw land. Je kunt dit aanpassen indien nodig.',
    reviewTitle: 'Controle & Verstuur',
    reviewSubtitle: 'Controleer je gegevens voordat je indient.',
    timelineTitle: 'Wat gebeurt er hierna?',
    timelineSteps: [
      'Aanvraag versturen',
      'Globale beoordeling',
      'Uitnodigingsmail',
      'Maak je wachtwoord aan',
      'Welkom bij Project HELP {country}',
    ],
    submitButton: 'Aanvraag versturen',
    submitting: 'Versturen…',
    successTitle: 'Bedankt!',
    successBody: 'Je aanvraag is succesvol ontvangen.',
    successNextTitle: 'Wat gebeurt er hierna?',
    successSteps: [
      'Ons Global Team bekijkt je aanvraag.',
      'Na goedkeuring ontvang je automatisch een uitnodigingsmail.',
      'Je maakt je wachtwoord aan.',
      'Je eerste login start de onboarding van Project HELP in jouw land.',
    ],
    backToHome: 'Terug naar homepage',
    stepLanguage: 'Taal',
    stepWelcome: 'Welkom',
    stepCountry: 'Land',
    stepAbout: 'Over jou',
    stepRole: 'Rol',
    stepAdminLang: 'Admin taal',
    stepPublicLang: 'Publieke taal',
    stepReview: 'Controle',
    next: 'Verder',
    back: 'Terug',
    stepProgress: 'Stap {n} van {total}',
    selectPlaceholder: 'Kies…',
    errRequired: 'Vul alle verplichte velden in.',
    errEmail: 'Vul een geldig e-mailadres in.',
    errCountry: 'Selecteer een land.',
    errName: 'Vul je volledige naam in.',
    reviewCountry: 'Land',
    reviewRole: 'Rol',
    reviewName: 'Naam',
    reviewEmail: 'E-mail',
    reviewPhone: 'Telefoon',
    reviewCity: 'Stad',
    reviewOrg: 'Organisatie',
    reviewWizardLang: 'Wizard taal',
    reviewAdminLang: 'Admin taal',
    reviewPublicLang: 'Publieke website taal',
    roles: {
      country_director: 'Country Director',
      pastor: 'Pastor / Kerkleider',
      youth_leader: 'Jeugdleider',
      helper: 'Helper / Vrijwilliger',
      media: 'Media team',
      other: 'Anders',
    },
  },
  es: {
    welcomeTitle: 'Bienvenido a Project HELP Europe',
    welcomeSubtitle: 'Elige el idioma que te gustaría usar durante esta configuración.',
    startTitle: 'Bienvenido',
    startBody: 'Project HELP ayuda a las organizaciones a lanzar iniciativas de bienestar mental de forma segura y profesional. Esta configuración solo toma unos minutos.',
    startButton: 'Empezar',
    countryQuestion: '¿Para qué país te postulas?',
    aboutYouTitle: 'Sobre ti',
    fullName: 'Nombre completo',
    email: 'Dirección de correo electrónico',
    phone: 'Teléfono (opcional)',
    city: 'Ciudad (opcional)',
    organization: 'Iglesia / Organización (opcional)',
    roleTitle: 'Tu rol',
    roleQuestion: '¿Cuál es tu rol?',
    adminLangTitle: 'Idioma de administración',
    adminLangQuestion: '¿Qué idioma te gustaría usar en la administración?',
    adminLangHint: 'Esto es independiente del idioma del sitio público.',
    publicLangTitle: 'Idioma del sitio público',
    publicLangQuestion: '¿Qué idioma debería usar el sitio público?',
    publicLangHint: 'Preseleccionado según tu país. Puedes cambiarlo si es necesario.',
    reviewTitle: 'Revisión & Envío',
    reviewSubtitle: 'Por favor, revisa tus datos antes de enviar.',
    timelineTitle: '¿Qué pasa después?',
    timelineSteps: [
      'Enviar solicitud',
      'Revisión global',
      'Correo de invitación',
      'Crea tu contraseña',
      'Bienvenido a Project HELP {country}',
    ],
    submitButton: 'Enviar solicitud',
    submitting: 'Enviando…',
    successTitle: '¡Gracias!',
    successBody: 'Tu solicitud se ha recibido correctamente.',
    successNextTitle: '¿Qué pasa después?',
    successSteps: [
      'Nuestro Equipo Global revisa tu solicitud.',
      'Una vez aprobada, recibirás automáticamente un correo de invitación.',
      'Creas tu contraseña.',
      'Tu primer inicio de sesión inicia la incorporación de Project HELP en tu país.',
    ],
    backToHome: 'Volver al inicio',
    stepLanguage: 'Idioma',
    stepWelcome: 'Bienvenido',
    stepCountry: 'País',
    stepAbout: 'Sobre ti',
    stepRole: 'Rol',
    stepAdminLang: 'Idioma admin',
    stepPublicLang: 'Idioma público',
    stepReview: 'Revisión',
    next: 'Continuar',
    back: 'Atrás',
    stepProgress: 'Paso {n} de {total}',
    selectPlaceholder: 'Elegir…',
    errRequired: 'Por favor, completa todos los campos obligatorios.',
    errEmail: 'Por favor, introduce una dirección de correo electrónico válida.',
    errCountry: 'Por favor, selecciona un país.',
    errName: 'Por favor, introduce tu nombre completo.',
    reviewCountry: 'País',
    reviewRole: 'Rol',
    reviewName: 'Nombre',
    reviewEmail: 'Correo',
    reviewPhone: 'Teléfono',
    reviewCity: 'Ciudad',
    reviewOrg: 'Organización',
    reviewWizardLang: 'Idioma del asistente',
    reviewAdminLang: 'Idioma de administración',
    reviewPublicLang: 'Idioma del sitio público',
    roles: {
      country_director: 'Director de país',
      pastor: 'Pastor / Líder de iglesia',
      youth_leader: 'Líder juvenil',
      helper: 'Ayudante / Voluntario',
      media: 'Equipo de medios',
      other: 'Otro',
    },
  },
  de: {
    welcomeTitle: 'Willkommen bei Project HELP Europe',
    welcomeSubtitle: 'Wählen Sie die Sprache, die Sie während dieser Einrichtung verwenden möchten.',
    startTitle: 'Willkommen',
    startBody: 'Project HELP hilft Organisationen, Initiativen für geistige Gesundheit sicher und professionell zu starten. Diese Einrichtung dauert nur wenige Minuten.',
    startButton: 'Starten',
    countryQuestion: 'Für welches Land bewerben Sie sich?',
    aboutYouTitle: 'Über Sie',
    fullName: 'Vollständiger Name',
    email: 'E-Mail-Adresse',
    phone: 'Telefon (optional)',
    city: 'Stadt (optional)',
    organization: 'Kirche / Organisation (optional)',
    roleTitle: 'Ihre Rolle',
    roleQuestion: 'Was ist Ihre Rolle?',
    adminLangTitle: 'Admin-Sprache',
    adminLangQuestion: 'Welche Sprache möchten Sie im Admin-Bereich verwenden?',
    adminLangHint: 'Dies ist unabhängig von der Sprache der öffentlichen Website.',
    publicLangTitle: 'Sprache der öffentlichen Website',
    publicLangQuestion: 'Welche Sprache soll die öffentliche Website verwenden?',
    publicLangHint: 'Vorausgewählt basierend auf Ihrem Land. Sie können es bei Bedarf ändern.',
    reviewTitle: 'Überprüfung & Absenden',
    reviewSubtitle: 'Bitte überprüfen Sie Ihre Angaben vor dem Absenden.',
    timelineTitle: 'Was passiert als Nächstes?',
    timelineSteps: [
      'Antrag einreichen',
      'Globale Prüfung',
      'Einladungs-E-Mail',
      'Passwort erstellen',
      'Willkommen bei Project HELP {country}',
    ],
    submitButton: 'Antrag einreichen',
    submitting: 'Senden…',
    successTitle: 'Vielen Dank!',
    successBody: 'Ihr Antrag wurde erfolgreich eingereicht.',
    successNextTitle: 'Was passiert als Nächstes?',
    successSteps: [
      'Unser Global Team prüft Ihren Antrag.',
      'Nach Genehmigung erhalten Sie automatisch eine Einladungs-E-Mail.',
      'Sie erstellen Ihr Passwort.',
      'Ihre erste Anmeldung startet das Onboarding von Project HELP in Ihrem Land.',
    ],
    backToHome: 'Zurück zur Startseite',
    stepLanguage: 'Sprache',
    stepWelcome: 'Willkommen',
    stepCountry: 'Land',
    stepAbout: 'Über Sie',
    stepRole: 'Rolle',
    stepAdminLang: 'Admin-Sprache',
    stepPublicLang: 'Öffentliche Sprache',
    stepReview: 'Überprüfung',
    next: 'Fortfahren',
    back: 'Zurück',
    stepProgress: 'Schritt {n} von {total}',
    selectPlaceholder: 'Wählen…',
    errRequired: 'Bitte füllen Sie alle Pflichtfelder aus.',
    errEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
    errCountry: 'Bitte wählen Sie ein Land.',
    errName: 'Bitte geben Sie Ihren vollständigen Namen ein.',
    reviewCountry: 'Land',
    reviewRole: 'Rolle',
    reviewName: 'Name',
    reviewEmail: 'E-Mail',
    reviewPhone: 'Telefon',
    reviewCity: 'Stadt',
    reviewOrg: 'Organisation',
    reviewWizardLang: 'Assistent-Sprache',
    reviewAdminLang: 'Admin-Sprache',
    reviewPublicLang: 'Sprache der öffentlichen Website',
    roles: {
      country_director: 'Country Director',
      pastor: 'Pastor / Kirchenleiter',
      youth_leader: 'Jugendleiter',
      helper: 'Helfer / Freiwilliger',
      media: 'Medienteam',
      other: 'Andere',
    },
  },
  pl: {
    welcomeTitle: 'Witamy w Project HELP Europe',
    welcomeSubtitle: 'Wybierz język, którego chcesz używać podczas tej konfiguracji.',
    startTitle: 'Witamy',
    startBody: 'Project HELP pomaga organizacjom bezpiecznie i profesjonalnie uruchamiać inicjatywy dotyczące dobrostanu psychicznego. Ta konfiguracja zajmuje tylko kilka minut.',
    startButton: 'Rozpocznij',
    countryQuestion: 'O jaki kraj się ubiegasz?',
    aboutYouTitle: 'O Tobie',
    fullName: 'Imię i nazwisko',
    email: 'Adres e-mail',
    phone: 'Telefon (opcjonalnie)',
    city: 'Miasto (opcjonalnie)',
    organization: 'Kościół / Organizacja (opcjonalnie)',
    roleTitle: 'Twoja rola',
    roleQuestion: 'Jaka jest Twoja rola?',
    adminLangTitle: 'Język administratora',
    adminLangQuestion: 'Jakiego języka chcesz używać w panelu administratora?',
    adminLangHint: 'To jest niezależne od języka publicznej strony.',
    publicLangTitle: 'Język publicznej strony',
    publicLangQuestion: 'Jakiego języka powinna używać publiczna strona?',
    publicLangHint: 'Wstępnie wybrany na podstawie Twojego kraju. Możesz to zmienić w razie potrzeby.',
    reviewTitle: 'Sprawdzenie & Wyślij',
    reviewSubtitle: 'Sprawdź swoje dane przed wysłaniem.',
    timelineTitle: 'Co dalej?',
    timelineSteps: [
      'Wyślij zgłoszenie',
      'Globalna weryfikacja',
      'E-mail z zaproszeniem',
      'Utwórz hasło',
      'Witamy w Project HELP {country}',
    ],
    submitButton: 'Wyślij zgłoszenie',
    submitting: 'Wysyłanie…',
    successTitle: 'Dziękujemy!',
    successBody: 'Twoje zgłoszenie zostało pomyślnie przyjęte.',
    successNextTitle: 'Co dalej?',
    successSteps: [
      'Nasz Globalny Zespół sprawdza Twoją prośbę.',
      'Po zatwierdzeniu automatycznie otrzymasz e-mail z zaproszeniem.',
      'Tworzysz swoje hasło.',
      'Twoje pierwsze logowanie rozpoczyna onboarding Project HELP w Twoim kraju.',
    ],
    backToHome: 'Powrót do strony głównej',
    stepLanguage: 'Język',
    stepWelcome: 'Witamy',
    stepCountry: 'Kraj',
    stepAbout: 'O Tobie',
    stepRole: 'Rola',
    stepAdminLang: 'Język admin',
    stepPublicLang: 'Język publiczny',
    stepReview: 'Sprawdzenie',
    next: 'Dalej',
    back: 'Wstecz',
    stepProgress: 'Krok {n} z {total}',
    selectPlaceholder: 'Wybierz…',
    errRequired: 'Wypełnij wszystkie wymagane pola.',
    errEmail: 'Wprowadź prawidłowy adres e-mail.',
    errCountry: 'Wybierz kraj.',
    errName: 'Wprowadź swoje imię i nazwisko.',
    reviewCountry: 'Kraj',
    reviewRole: 'Rola',
    reviewName: 'Imię',
    reviewEmail: 'E-mail',
    reviewPhone: 'Telefon',
    reviewCity: 'Miasto',
    reviewOrg: 'Organizacja',
    reviewWizardLang: 'Język kreatora',
    reviewAdminLang: 'Język administratora',
    reviewPublicLang: 'Język publicznej strony',
    roles: {
      country_director: 'Dyrektor kraju',
      pastor: 'Pastor / Lider kościoła',
      youth_leader: 'Lider młodzieży',
      helper: 'Pomocnik / Wolontariusz',
      media: 'Zespół medialny',
      other: 'Inne',
    },
  },
};

const WIZARD_LANGUAGES = [
  { code: 'en', label: 'English',     flag: '🇬🇧' },
  { code: 'fr', label: 'Français',    flag: '🇫🇷' },
  { code: 'pt', label: 'Português',   flag: '🇵🇹' },
  { code: 'nl', label: 'Nederlands',  flag: '🇳🇱' },
  { code: 'es', label: 'Español',     flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch',     flag: '🇩🇪' },
  { code: 'pl', label: 'Polski',      flag: '🇵🇱' },
];

const ROLE_OPTIONS = [
  'country_director',
  'pastor',
  'youth_leader',
  'helper',
  'media',
  'other',
];

const ALL_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'pt', label: 'Português' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pl', label: 'Polski' },
  { code: 'it', label: 'Italiano' },
  { code: 'ro', label: 'Română' },
];

const TOTAL_STEPS = 8;

// ─── Country flag helper ──────────────────────────────────────────────────────

function countryCodeToFlag(code: string): string {
  if (!code || code.length !== 2) return '🏳️';
  const codePoints = code.toUpperCase().split('').map(c => 0x1f1e6 + c.charCodeAt(0) - 65);
  return String.fromCodePoint(...codePoints);
}

function languageLabel(code: string): string {
  return ALL_LANGUAGES.find(l => l.code === code)?.label ?? code;
}

// ─── Step indicator ────────────────────────────────────────────────────────────

function StepIndicator({ current, t }: { current: number; t: Record<string, any> }) {
  const stepLabels = [
    t.stepLanguage, t.stepWelcome, t.stepCountry, t.stepAbout,
    t.stepRole, t.stepAdminLang, t.stepPublicLang, t.stepReview,
  ];

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="h-1 rounded-full bg-white/6 overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
          initial={{ width: 0 }}
          animate={{ width: `${((current + 1) / TOTAL_STEPS) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {/* Step dots */}
      <div className="flex items-center justify-between">
        {stepLabels.map((label, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all duration-300 ${
              i < current
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : i === current
                  ? 'bg-ember-500/15 border-ember-500/40 text-ember-400'
                  : 'bg-white/[0.03] border-white/8 text-white/20'
            }`}>
              {i < current ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span className={`text-[9px] font-body hidden sm:block ${i === current ? 'text-white/60' : 'text-white/20'}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Country badge ─────────────────────────────────────────────────────────────

function CountryBadge({ country, className = '' }: { country: Country | undefined; className?: string }) {
  if (!country) return null;
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ember-500/8 border border-ember-500/20 ${className}`}>
      <span className="text-base leading-none">{countryCodeToFlag(country.code)}</span>
      <span className="text-xs font-body font-medium text-white/70">{country.name}</span>
    </div>
  );
}

// ─── Timeline card ─────────────────────────────────────────────────────────────

function TimelineCard({ t, countryName }: { t: Record<string, any>; countryName: string }) {
  const steps: string[] = t.timelineSteps;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
      <p className="text-xs font-body font-semibold text-white/50 mb-4">{t.timelineTitle}</p>
      <div className="space-y-0">
        {steps.map((stepText, i) => {
          const isLast = i === steps.length - 1;
          const text = stepText.replace('{country}', countryName);
          return (
            <div key={i} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold border ${
                  isLast
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    : 'bg-ember-500/10 border-ember-500/25 text-ember-400/70'
                }`}>
                  {isLast ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                {!isLast && <div className="w-px h-6 bg-white/10 mt-1" />}
              </div>
              <p className={`text-sm font-body pt-1 ${isLast ? 'text-white/80 font-medium' : 'text-white/45'}`}>
                {text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function StartWizardPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>({
    wizardLanguage: '',
    country: '',
    fullName: '',
    email: '',
    phone: '',
    city: '',
    organizationName: '',
    role: '',
    adminLanguage: '',
    publicLanguage: '',
  });
  const [countries, setCountries] = useState<Country[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [langJustSelected, setLangJustSelected] = useState(false);

  const t = useMemo(() => WIZARD_I18N[data.wizardLanguage] ?? WIZARD_I18N.en, [data.wizardLanguage]);

  // Load countries and organizations from database
  useEffect(() => {
    async function load() {
      const [countriesRes, orgsRes] = await Promise.all([
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('countries') as any).select('*').eq('is_active', true).order('name'),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from('organizations') as any).select('*').eq('is_active', true).order('name'),
      ]);
      setCountries((countriesRes.data ?? []) as Country[]);
      setOrgs((orgsRes.data ?? []) as Organization[]);
    }
    load();
  }, []);

  // When country changes, set default public language (org id stored silently in background)
  const selectedCountry = useMemo(
    () => countries.find(c => c.code === data.country),
    [countries, data.country],
  );

  const selectedOrg = useMemo(
    () => orgs.find(o => o.country === data.country),
    [orgs, data.country],
  );

  const handleCountrySelect = useCallback((code: string) => {
    const country = countries.find(c => c.code === code);
    setData(prev => ({
      ...prev,
      country: code,
      publicLanguage: country?.default_language ?? prev.publicLanguage,
      adminLanguage: prev.adminLanguage || country?.default_language || 'en',
    }));
  }, [countries]);

  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const handleLanguageSelect = (code: string) => {
    set('wizardLanguage', code);
    setLangJustSelected(true);
  };

  // Auto-advance from step 0 to step 1 ~600ms after language selection
  useEffect(() => {
    if (langJustSelected && step === 0 && data.wizardLanguage) {
      const timer = setTimeout(() => {
        setStep(1);
        setLangJustSelected(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [langJustSelected, step, data.wizardLanguage]);

  // ─── Validation ──────────────────────────────────────────────────────────────

  const emailValid = /\S+@\S+\.\S+/.test(data.email);
  const nameValid = data.fullName.trim().length >= 2;

  const fieldError = (field: string): string | null => {
    if (!touched[field]) return null;
    switch (field) {
      case 'fullName': return nameValid ? null : t.errName;
      case 'email': return emailValid ? null : t.errEmail;
      default: return null;
    }
  };

  const canProceed = useCallback((): boolean => {
    switch (step) {
      case 0: return !!data.wizardLanguage;
      case 2: return !!data.country;
      case 3: return nameValid && emailValid;
      case 4: return !!data.role;
      case 5: return !!data.adminLanguage;
      case 6: return !!data.publicLanguage;
      default: return true;
    }
  }, [step, data, nameValid, emailValid]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    const org = orgs.find(o => o.country === data.country);
    const orgId = org?.id ?? `project-help-${data.country.toLowerCase()}`;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: dbError } = await (supabase.from('global_access_requests') as any).insert({
      full_name:            data.fullName.trim(),
      email:                data.email.trim().toLowerCase(),
      phone:                data.phone.trim() || null,
      country:              data.country,
      organization_id:      orgId,
      local_role:           data.role,
      requested_admin_role: data.role === 'country_director' ? 'country_director' : 'viewer',
      public_language:      data.publicLanguage,
      admin_language:       data.adminLanguage,
      wizard_language:      data.wizardLanguage,
      message:              data.organizationName.trim()
        ? `Organisation: ${data.organizationName.trim()}${data.city.trim() ? ` · City: ${data.city.trim()}` : ''}`
        : (data.city.trim() ? `City: ${data.city.trim()}` : null),
      status:               'pending',
    });

    if (dbError) {
      setError(t.errRequired);
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setSubmitting(false);
  };

  // Personalized title: "Project HELP Portugal" etc.
  const personalizedTitle = useMemo(() => {
    if (!selectedCountry) return t.welcomeTitle;
    const countryName = selectedCountry.name;
    const base = t.welcomeTitle.replace(' Europe', '');
    return `${base} ${countryName}`;
  }, [selectedCountry, t]);

  // ─── Step content renderers ─────────────────────────────────────────────────

  const renderStep = () => {
    switch (step) {
      // Step 1: Language
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-px w-8 bg-ember-500/40" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">Project HELP Europe</span>
                <div className="h-px w-8 bg-ember-500/40" />
              </div>
              <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-3">
                {t.welcomeTitle}
              </h1>
              <p className="text-white/40 font-body text-sm leading-relaxed max-w-md mx-auto">
                {t.welcomeSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WIZARD_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 ${
                    data.wizardLanguage === lang.code
                      ? 'bg-ember-500/10 border-ember-500/30 shadow-[0_0_20px_rgba(249,115,22,0.08)]'
                      : 'bg-white/[0.02] border-white/8 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span className={`font-body text-sm font-medium ${data.wizardLanguage === lang.code ? 'text-white' : 'text-white/55'}`}>
                    {lang.label}
                  </span>
                  {data.wizardLanguage === lang.code && (
                    <Check className="w-4 h-4 text-ember-400 ml-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>
        );

      // Step 2: Welcome
      case 1:
        return (
          <div className="text-center space-y-6 py-8">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-20 h-20 rounded-3xl bg-ember-500/10 border border-ember-500/20 flex items-center justify-center mx-auto"
            >
              <Sparkles className="w-10 h-10 text-ember-400" />
            </motion.div>
            <div>
              <h2 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-4">
                {t.startTitle}
              </h2>
              <p className="text-white/45 font-body text-sm leading-relaxed max-w-md mx-auto">
                {t.startBody}
              </p>
            </div>
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                color: '#fff',
                boxShadow: '0 4px 24px rgba(249,115,22,0.18)',
              }}
            >
              {t.startButton}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        );

      // Step 3: Country
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepCountry}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight">
                {t.countryQuestion}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {countries.map(country => (
                <button
                  key={country.code}
                  onClick={() => handleCountrySelect(country.code)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-left ${
                    data.country === country.code
                      ? 'bg-ember-500/10 border-ember-500/30 shadow-[0_0_20px_rgba(249,115,22,0.08)]'
                      : 'bg-white/[0.02] border-white/8 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="text-3xl">{countryCodeToFlag(country.code)}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-body text-sm font-semibold ${data.country === country.code ? 'text-white' : 'text-white/65'}`}>
                      {country.name}
                    </p>
                    {country.native_name && (
                      <p className="text-xs text-white/30 font-body">{country.native_name}</p>
                    )}
                  </div>
                  {data.country === country.code && <Check className="w-4 h-4 text-ember-400 flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>
        );

      // Step 4: About you
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepAbout}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight">{t.aboutYouTitle}</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/55 font-body mb-1.5">
                  {t.fullName} <span className="text-ember-400/70">*</span>
                </label>
                <input
                  type="text"
                  value={data.fullName}
                  onChange={e => set('fullName', e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, fullName: true }))}
                  className={`w-full bg-white/[0.04] border rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:bg-white/[0.06] transition-all ${
                    touched.fullName && !nameValid
                      ? 'border-rose-500/40 focus:border-rose-500/50'
                      : 'border-white/10 focus:border-ember-500/50'
                  }`}
                />
                {fieldError('fullName') && (
                  <p className="text-xs text-rose-400/80 font-body mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3 h-3" />
                    {fieldError('fullName')}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/55 font-body mb-1.5">
                  {t.email} <span className="text-ember-400/70">*</span>
                </label>
                <input
                  type="email"
                  value={data.email}
                  onChange={e => set('email', e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, email: true }))}
                  className={`w-full bg-white/[0.04] border rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:bg-white/[0.06] transition-all ${
                    touched.email && !emailValid
                      ? 'border-rose-500/40 focus:border-rose-500/50'
                      : 'border-white/10 focus:border-ember-500/50'
                  }`}
                />
                {fieldError('email') && (
                  <p className="text-xs text-rose-400/80 font-body mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3 h-3" />
                    {fieldError('email')}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/55 font-body mb-1.5">{t.phone}</label>
                  <input
                    type="tel"
                    value={data.phone}
                    onChange={e => set('phone', e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/55 font-body mb-1.5">{t.city}</label>
                  <input
                    type="text"
                    value={data.city}
                    onChange={e => set('city', e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/55 font-body mb-1.5">{t.organization}</label>
                <input
                  type="text"
                  value={data.organizationName}
                  onChange={e => set('organizationName', e.target.value)}
                  placeholder="Universal Church Portugal"
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all"
                />
              </div>
            </div>
          </div>
        );

      // Step 5: Role
      case 4:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepRole}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight">{t.roleQuestion}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROLE_OPTIONS.map(role => (
                <button
                  key={role}
                  onClick={() => set('role', role)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-left ${
                    data.role === role
                      ? 'bg-ember-500/10 border-ember-500/30 shadow-[0_0_20px_rgba(249,115,22,0.08)]'
                      : 'bg-white/[0.02] border-white/8 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    data.role === role ? 'bg-ember-500/15' : 'bg-white/[0.04]'
                  }`}>
                    <span className="text-xs font-bold text-white/40">{ROLE_OPTIONS.indexOf(role) + 1}</span>
                  </div>
                  <span className={`font-body text-sm font-medium ${data.role === role ? 'text-white' : 'text-white/55'}`}>
                    {t.roles[role]}
                  </span>
                  {data.role === role && <Check className="w-4 h-4 text-ember-400 ml-auto" />}
                </button>
              ))}
            </div>
          </div>
        );

      // Step 6: Admin language
      case 5:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Languages className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepAdminLang}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight mb-1">{t.adminLangQuestion}</h2>
              <p className="text-white/35 font-body text-xs">{t.adminLangHint}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ALL_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => set('adminLanguage', lang.code)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 ${
                    data.adminLanguage === lang.code
                      ? 'bg-ember-500/10 border-ember-500/30 shadow-[0_0_20px_rgba(249,115,22,0.08)]'
                      : 'bg-white/[0.02] border-white/8 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="text-xl">{countryCodeToFlag(lang.code === 'en' ? 'GB' : lang.code.toUpperCase())}</span>
                  <span className={`font-body text-sm font-medium ${data.adminLanguage === lang.code ? 'text-white' : 'text-white/55'}`}>
                    {lang.label}
                  </span>
                  {data.adminLanguage === lang.code && <Check className="w-4 h-4 text-ember-400 ml-auto" />}
                </button>
              ))}
            </div>
            {selectedCountry && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sky-500/6 border border-sky-500/12">
                <Globe className="w-3.5 h-3.5 text-sky-400/60" />
                <span className="text-xs text-sky-300/60 font-body">
                  {selectedCountry.name}: {t.reviewAdminLang} = <span className="text-sky-300">{languageLabel(data.adminLanguage)}</span> · {t.reviewPublicLang} = <span className="text-sky-300">{languageLabel(data.publicLanguage)}</span>
                </span>
              </div>
            )}
          </div>
        );

      // Step 7: Public language
      case 6:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepPublicLang}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight mb-1">{t.publicLangQuestion}</h2>
              <p className="text-white/35 font-body text-xs">{t.publicLangHint}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ALL_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => set('publicLanguage', lang.code)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 ${
                    data.publicLanguage === lang.code
                      ? 'bg-ember-500/10 border-ember-500/30 shadow-[0_0_20px_rgba(249,115,22,0.08)]'
                      : 'bg-white/[0.02] border-white/8 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="text-xl">{countryCodeToFlag(lang.code === 'en' ? 'GB' : lang.code.toUpperCase())}</span>
                  <span className={`font-body text-sm font-medium ${data.publicLanguage === lang.code ? 'text-white' : 'text-white/55'}`}>
                    {lang.label}
                  </span>
                  {data.publicLanguage === lang.code && <Check className="w-4 h-4 text-ember-400 ml-auto" />}
                </button>
              ))}
            </div>
          </div>
        );

      // Step 8: Review
      case 7:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-ember-400/60" />
                <span className="text-xs font-medium tracking-[0.18em] uppercase text-ember-400/50 font-body">{t.stepReview}</span>
              </div>
              <h2 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight mb-1">{t.reviewTitle}</h2>
              <p className="text-white/35 font-body text-xs">{t.reviewSubtitle}</p>
            </div>

            {/* Summary card */}
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
              <div className="p-5 space-y-3">
                {[
                  { icon: MapPin,    label: t.reviewCountry,     value: selectedCountry ? `${countryCodeToFlag(selectedCountry.code)} ${selectedCountry.name}` : data.country },
                  { icon: User,      label: t.reviewName,         value: data.fullName },
                  { icon: Mail,      label: t.reviewEmail,        value: data.email },
                  ...(data.phone ? [{ icon: Phone, label: t.reviewPhone, value: data.phone }] : []),
                  ...(data.city.trim() ? [{ icon: MapPinned, label: t.reviewCity, value: data.city }] : []),
                  ...(data.organizationName.trim() ? [{ icon: Building2, label: t.reviewOrg, value: data.organizationName }] : []),
                  { icon: Shield,    label: t.reviewRole,         value: t.roles[data.role] ?? data.role },
                  { icon: Languages, label: t.reviewWizardLang,  value: languageLabel(data.wizardLanguage) },
                  { icon: Languages, label: t.reviewAdminLang,   value: languageLabel(data.adminLanguage) },
                  { icon: Globe,     label: t.reviewPublicLang,   value: languageLabel(data.publicLanguage) },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-white/4 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/6 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-3.5 h-3.5 text-white/30" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-white/25 font-body uppercase tracking-wider">{item.label}</p>
                      <p className="text-sm text-white/75 font-body font-medium truncate">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline card */}
            <TimelineCard t={t} countryName={selectedCountry?.name ?? data.country} />

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/8 border border-rose-500/15">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-rose-300 font-body">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl font-body font-semibold text-sm transition-all duration-200 disabled:opacity-50"
              style={{
                background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                color: '#fff',
                boxShadow: '0 4px 24px rgba(249,115,22,0.18)',
              }}
            >
              {submitting
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Send className="w-4 h-4" />
              }
              {submitting ? t.submitting : t.submitButton}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  // ─── Success screen ──────────────────────────────────────────────────────────

  if (submitted) {
    const countryName = selectedCountry?.name ?? data.country;
    return (
      <div className="min-h-screen bg-[#050709] flex flex-col items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-md w-full"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-20 h-20 rounded-3xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center mx-auto mb-8"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </motion.div>
          <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-3">
            {t.successTitle}
          </h1>
          <p className="text-white/45 font-body text-sm leading-relaxed mb-8">
            {t.successBody}
          </p>

          {/* Next steps timeline */}
          <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5 mb-8 text-left">
            <p className="text-xs font-body font-semibold text-white/50 mb-4">{t.successNextTitle}</p>
            <div className="space-y-4">
              {(t.successSteps as string[]).map((stepText, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.4 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-sm text-white/55 font-body leading-relaxed pt-0.5">
                    {stepText}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-body font-semibold text-sm transition-all duration-200 hover:scale-[1.02]"
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
              color: '#fff',
              boxShadow: '0 4px 24px rgba(249,115,22,0.18)',
            }}
          >
            {t.backToHome}
          </Link>
        </motion.div>
      </div>
    );
  }

  // ─── Main wizard layout ──────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#050709] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-5 border-b border-white/6">
        <Link href="/" className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={80} height={32} className="h-7 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-3">
          {selectedCountry && step >= 2 && (
            <CountryBadge country={selectedCountry} />
          )}
          {data.wizardLanguage && (
            <div className="flex items-center gap-1.5 text-xs text-white/30 font-body">
              <Globe className="w-3.5 h-3.5" />
              {languageLabel(data.wizardLanguage)}
            </div>
          )}
        </div>
      </div>

      {/* Wizard content */}
      <div className="flex-1 flex items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl">
          {/* Personalized title for steps after country selection */}
          {step >= 2 && selectedCountry && (
            <div className="text-center mb-6">
              <p className="text-sm font-heading font-bold text-white/80 tracking-tight">
                {personalizedTitle}
              </p>
            </div>
          )}

          {/* Step indicator — visible from step 1 onward */}
          {step >= 0 && data.wizardLanguage && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-body text-white/30">
                  {(t.stepProgress as string).replace('{n}', String(step + 1)).replace('{total}', String(TOTAL_STEPS))}
                </span>
                <span className="text-xs font-body text-white/15">
                  {Math.round(((step + 1) / TOTAL_STEPS) * 100)}%
                </span>
              </div>
              <StepIndicator current={step} t={t} />
            </div>
          )}

          {/* Step content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          {step > 1 && step < 7 && (
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/6">
              <button
                onClick={() => setStep(s => Math.max(0, s - 1))}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-body text-white/35 hover:text-white/65 border border-white/8 hover:border-white/15 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.back}
              </button>
              {step < 7 && (
                <button
                  onClick={() => canProceed() && setStep(s => s + 1)}
                  disabled={!canProceed()}
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-body font-semibold transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: canProceed() ? 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)' : 'rgba(255,255,255,0.06)',
                    color: canProceed() ? '#fff' : 'rgba(255,255,255,0.3)',
                  }}
                >
                  {t.next}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Back button on review step */}
          {step === 7 && (
            <div className="flex items-center justify-start mt-6">
              <button
                onClick={() => setStep(6)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-body text-white/35 hover:text-white/65 border border-white/8 hover:border-white/15 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.back}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

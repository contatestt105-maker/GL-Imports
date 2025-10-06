// Configuração do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyCdVXg_4bB8b-0GvCsOM17f7viDJe6VJbk",
    authDomain: "loja-gabriella.firebaseapp.com",
    projectId: "loja-gabriella",
    storageBucket: "loja-gabriella.firebasestorage.app",
    messagingSenderId: "763347160181",
    appId: "1:763347160181:web:b1bbdbd554fbc91c8abc3c",
    measurementId: "G-LRTJ2PQFHY"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();

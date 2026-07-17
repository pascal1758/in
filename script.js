// 1. IMPORT FIREBASE
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
  import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
  import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

  // 2. TA CONFIG FIREBASE -> COLLE LA TIENNE ICI
  const firebaseConfig = VOTRE_CONFIG_FIREBASE_ICI;

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const storage = getStorage(app);
  const produitsRef = collection(db, "produits");

  // 3. LOGIQUE AJOUTER UN PRODUIT
  document.getElementById('btn-ajouter').onclick = async () => {
    const nom = document.getElementById('nom').value;
    const desc = document.getElementById('desc').value;
    const prix = document.getElementById('prix').value;
    const file = document.getElementById('image').files[0];

    if (!nom ||!prix ||!file) {
      alert("Nom, Prix et Image sont obligatoires");
      return;
    }

    // Upload image -> Storage
    const storageRef = ref(storage, `images/${Date.now()}_${file.name}`);
    const snap = await uploadBytes(storageRef, file);
    const urlImage = await getDownloadURL(snap.ref);

    // Ajout dans la base -> Firestore
    await addDoc(produitsRef, {
      nom, desc, prix: parseInt(prix), image: urlImage, date: serverTimestamp()
    });

    // Reset form
    document.getElementById('nom').value = '';
    document.getElementById('desc').value = '';
    document.getElementById('prix').value = '';
    document.getElementById('image').value = '';
    alert("Annonce publiée!");
  };

  // 4. LOGIQUE AFFICHER EN TEMPS REEL
  const q = query(produitsRef, orderBy("date", "desc"));
  onSnapshot(q, (snapshot) => {
    const listeEl = document.getElementById('liste-produits');
    listeEl.innerHTML = '';
    snapshot.forEach(doc => {
      const p = doc.data();
      listeEl.innerHTML += `
        <div class="carte">
          <img src="${p.image}" alt="${p.nom}">
          <div class="carte-body">
            <h3>${p.nom}</h3>
            <p class="desc">${p.desc}</p>
            <p class="prix">${p.prix.toLocaleString()} FCFA</p>
          </div>
        </div>
      `;
    });
  });
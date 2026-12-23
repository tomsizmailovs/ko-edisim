import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";

const navigationItems = [
 {
 page: "shopping",
 icon: "🛒",
 },
 {
 page: "mealPlans",
 icon: "📋",
 },
  {
    page: "home",
    icon: "🍔",
  },
  {
    page: "addMeal",
    icon: "➕",
  },
  {
    page: "settings",
    icon: "⚙️",
  },
  {
  page: "reset",
  icon: "♻️",
},
];

const mealSearchTexts = {
 Brokastis: {
  placeholder: "🔍 Meklēt brokastis...",
  empty: "Nav atrastu brokastu",
 },
 Pusdienas: {
  placeholder: "🔍 Meklēt pusdienas...",
  empty: "Nav atrastu pusdienu",
 },
 Vakariņas: {
  placeholder: "🔍 Meklēt vakariņas...",
  empty: "Nav atrastu vakariņu",
 },
 Deserts: {
  placeholder: "🔍 Meklēt desertu...",
  empty: "Nav atrastu desertu",
 },
 Ciemos: {
  placeholder: "🔍 Meklēt ēdienu...",
  empty: "Nav atrastu ēdienu",
 },
 Cits: {
  placeholder: "🔍 Meklēt preci...",
  empty: "Nav atrastu preču",
 },
};

const mealTypes = [
 {
   value: "Brokastis",
   label: "🍳 Brokastis",
 },
 {
   value: "Pusdienas",
   label: "🍝 Pusdienas",
 },
 {
   value: "Vakariņas",
   label: "🥩 Vakariņas",
 },
 {
   value: "Deserts",
   label: "🍰 Deserts",
 },
 {
   value: "Ciemos",
   label: "🎉 Ciemos",
 },
 {
   value: "Cits",
   label: "🛍️ Cits",
 },
];

const addMealCards = [
  ...mealTypes,

  {
    value: "addSide",
    label: "🍚 Piedevas",
  },

  {
    value: "addSalad",
    label: "🥗 Salāti",
  },
];

const filterGroups = {
  Brokastis: [
    ["Silts", "Auksts"],
    ["Salds", "Sāļš"],
    ["Olas", "Maize", "Pankūkas", "Biezpiens"],
    ["15 min"],
  ],

  Pusdienas: [
    ["Silts", "Auksts"],
    ["Salds", "Sāļš"],
    ["Zupa", "Nezupa"],
    ["15 min"],
  ],

  Vakariņas: [
    ["Silts", "Auksts"],
    ["Vista", "Cūka", "Liellops", "Zivs"],
  ],

   Deserts: [],
 Ciemos: [],
 Cits: [],
};

const settingsDividerStyle = {
  border: "none",
  borderTop: "1px solid #fff",
  margin: "12px 0",
};

const OWNER_EMAIL = "tomsizmailovs@gmail.com";

function normalizeProductName(name) {
  return (name || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("lv-LV");
}

function capitalizeFirst(text) {
 if (!text) return text;

 return text.charAt(0).toLocaleUpperCase("lv-LV") +
        text.slice(1);
}

function getMealPlanStorageKey(userId, databaseId) {
  return `mealPlan_${userId}_${databaseId}`;
}

function getMealProductsStorageKey(userId, databaseId) {
  return `mealProducts_${userId}_${databaseId}`;
}

function getHiddenAccessoryStorageKey(userId, databaseId) {
  return `hiddenAccessoryProducts_${userId}_${databaseId}`;
}

export default function App() {
  const galleryInputRef = useRef(null);
  const longPressRef = useRef(null);
  useEffect(() => {
 return () => {
   clearTimeout(longPressRef.current);
 };
}, []);
  const editTextareaRef = useRef(null);
  const [mealType, setMealType] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [meals,setMeals] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedSide, setSelectedSide] = useState([]);
const [selectedSalad, setSelectedSalad] = useState([]);
  const [currentPage, setCurrentPage] = useState("mealPlans");
  const [newMealName, setNewMealName] = useState("");
  const [editingMeal, setEditingMeal] = useState(null);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [savedMealPlans, setSavedMealPlans] = useState([]);
  const [session, setSession] = useState(null);
  const [hasDatabase, setHasDatabase] = useState(false);
  const [databaseId, setDatabaseId] = useState(null);
  const [databaseName, setDatabaseName] = useState("");
  const [showCreateDbPopup,  setShowCreateDbPopup] = useState(false);
  const [newDatabaseName,  setNewDatabaseName] = useState("");
  const [loadingDatabase, setLoadingDatabase] = useState(true);
  const [localDataReady, setLocalDataReady] = useState(false);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [sentInvites, setSentInvites] =  useState([]);
  const [loadingSession, setLoadingSession] = useState(true);
  const [searchText, setSearchText] = useState("");
  const TEMPLATE_DATABASE_ID = 1;
  const [showCreateNamePopup, setShowCreateNamePopup]
 = useState(false);
const [
  hiddenAccessoryProducts,
  setHiddenAccessoryProducts
] = useState({});

function TopNavigation() {
  return (
    
      <div
       style={{
 position: "sticky",
 top: "8px",
 zIndex: 1000,

 display: "flex",
 justifyContent: "center",
gap: "clamp(3px, 1.5vw, 10px)",
padding: "6px",
 marginBottom: "12px",

 borderRadius: "20px",

 backgroundColor: "rgba(255,255,255,0.65)",
 border: "1px solid rgba(255,255,255,0.5)",
boxShadow: "0 2px 10px rgba(0,0,0,0.15)",

 backdropFilter: "blur(10px)",
 WebkitBackdropFilter: "blur(10px)",
 width: "100%",
maxWidth: "380px",
boxSizing: "border-box",
marginLeft: "auto",
marginRight: "auto",
}}
      >
        {navigationItems.map((item) => (
          <button
            key={item.page}
            onClick={() => {

  if (item.page === "reset") {

    if (
      window.confirm(
        "Notīrīt iesākto?"
      )
    ) {

if (session?.user?.id && databaseId) {
  localStorage.removeItem(
    getMealPlanStorageKey(session.user.id, databaseId)
  );

  localStorage.removeItem(
    getMealProductsStorageKey(session.user.id, databaseId)
  );

  localStorage.removeItem(
    getHiddenAccessoryStorageKey(session.user.id, databaseId)
  );
}

localStorage.removeItem("uiState");

      setMealPlan({
 Brokastis: [],
 Pusdienas: [],
 Vakariņas: [],
 Deserts: [],
 Ciemos: [],
 Cits: [],
});

     setMealProducts({});
     setHiddenAccessoryProducts({});

      setMealType("");
      setSelectedTags([]);
      setSearchText("");

      setCurrentPage("home");
    }

    return;
  }

  setCurrentPage(item.page);

}}
            style={{
              width: "auto",
minWidth: 0,
flex: "1 1 0",
aspectRatio: "1 / 1",
height: "auto",
fontSize: "clamp(20px, 6vw, 30px)",


              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,

              borderRadius: "12px",

              border:
  currentPage === item.page
    ? "4px solid #0D4715"
    : "2px solid #000",
backgroundColor:
 currentPage === item.page
 ? "#C8E6C9"
 : "#ffffff",
cursor: "pointer",
            }}
          >
            {item.icon}
          </button>
        ))}
      </div>
  );
}

const pageTitleStyle = {
  marginTop: 0,
  marginBottom: "16px",
  textAlign: "center",
  fontSize: "28px",
  fontWeight: "bold",
};

async function acceptInvite(invite) {

  await supabase
    .from("user_databases")
    .insert([
      {
        user_id: session.user.id,
        database_id:
          invite.database_id
      }
    ]);

  await supabase
    .from("database_invites")
    .update({
      status: "accepted"
    })
    .eq("id", invite.id);

  await loadUserDatabases(session.user.id, session.user.email);
  setCurrentPage("mealPlans");
  setPendingInvites([]);
}

async function declineInvite(invite) {

  await supabase
    .from("database_invites")
    .update({
      status: "declined"
    })
    .eq("id", invite.id);

    setPendingInvites([]);
    setHasDatabase(false);
    setDatabaseId(null);
}

async function loadSentInvites() {

if (!session || !databaseId) return;

  const { data } =
    await supabase
      .from("database_invites")
      .select("*")
      .eq(
        "database_id",
        databaseId
      )
      .eq(
        "invited_by",
        session.user.id
      );

  setSentInvites(data || []);
}

async function shareDatabase(email) {

  const { data: existingInvite } =
    await supabase
      .from("database_invites")
      .select("*")
      .eq("database_id", databaseId)
      .eq("invited_email", email)
      .maybeSingle();

  if (existingInvite) {

    if (existingInvite.status === "accepted") {
      alert(
        "Lietotājam jau ir piekļuve datubāzei"
      );
      return;
    }

    if (existingInvite.status === "pending") {
      alert(
        "Šim lietotājam jau ir nosūtīts uzaicinājums"
      );
      return;
    }

    if (existingInvite.status === "declined") {

      const { error } =
        await supabase
          .from("database_invites")
          .update({
            status: "pending",
            invited_by: session.user.id,
            sender_email: session.user.email,
          })
          .eq("id", existingInvite.id);

      if (error) {
        alert("Kļūda");
        return;
      }

      alert("Uzaicinājums nosūtīts atkārtoti");

      await loadSentInvites();
      return;
    }
  }

  const { error } =
    await supabase
      .from("database_invites")
      .insert([
        {
          database_id: databaseId,
          invited_email: email,
          invited_by: session.user.id,
          sender_email: session.user.email,
          status: "pending",
        },
      ]);

  if (error) {
    alert("Kļūda");
    return;
  }

  alert("Uzaicinājums nosūtīts");

  await loadSentInvites();
}

async function signInGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: "google",
  });
}

async function signOut() {
  await supabase.auth.signOut();
}

const DoubleLine = ({ color = "#fff" }) => (

  <div
    style={{
      display: "flex",
      flexDirection: "column",
      margin: "8px 0",
    }}
  >

    <hr
      style={{
        border: "none",
        borderTop: `2px solid ${color}`,
        width: "100%",
        margin: 0,
      }}
    />

    <hr
      style={{
        border: "none",
        borderTop: `2px solid ${color}`,
        width: "100%",
        margin: "4px 0 0 0",
      }}
    />

  </div>
);

const [selectedSideItem, setSelectedSideItem] =
  useState(null);

const [selectedSaladItem, setSelectedSaladItem] =
  useState(null);

const [showSidesPopup, setShowSidesPopup] =
  useState(false);

const [showSaladsPopup, setShowSaladsPopup] =
  useState(false);

const [showSaveWarning, setShowSaveWarning]  = useState(false);
  
const [newMealTypes, setNewMealTypes] = useState([]);
const primaryMealType =  newMealTypes[0] || "";
  const hasLunchDinner =
  newMealTypes.includes("Pusdienas") ||
  newMealTypes.includes("Vakariņas");
  const hasNonDessertType =
 newMealTypes.some(
   type => type !== "Deserts"
 );

const [newMealImage, setNewMealImage] = useState(null);

const [allSides, setAllSides] = useState([]);
const [allSalads, setAllSalads] = useState([]);
const [sideProducts, setSideProducts] = useState({});
const [saladProducts, setSaladProducts] = useState({});

const [hasSides, setHasSides] =
  useState(false);

const [hasSalads, setHasSalads] =
  useState(false);

const [newMealSelectedTags,
  setNewMealSelectedTags] = useState([]);

  const [newMealProducts,
 setNewMealProducts] = useState([]);

const [mealProducts, setMealProducts] = useState({});
const [shoppingItems, setShoppingItems] = useState([]);
const [newShoppingItem, setNewShoppingItem] = useState("");
const [mealPlan, setMealPlan] = useState({
 Brokastis: [],
 Pusdienas: [],
 Vakariņas: [],
 Deserts: [],
 Ciemos: [],
 Cits: [],
});


// Atceramies, kuram lietotājam un datubāzei dati ielādēti
const loadedStorageKeyRef = useRef(null);

// Ielādējam konkrētā lietotāja un datubāzes datus
useEffect(() => {
  const userId = session?.user?.id;

  if (!userId || !databaseId) {
    loadedStorageKeyRef.current = null;
    setLocalDataReady(false);

     setMealPlan({
   Brokastis: [],
   Pusdienas: [],
   Vakariņas: [],
   Deserts: [],
   Ciemos: [],
   Cits: [],
 });

   setMealProducts({});
setHiddenAccessoryProducts({});
return;
  }

  const planKey = getMealPlanStorageKey(userId, databaseId);
  const productsKey = getMealProductsStorageKey(userId, databaseId);

  // Apturam saglabāšanu, kamēr ielādējam citus datus
  loadedStorageKeyRef.current = null;
  setLocalDataReady(false);

  let savedPlan;
  let savedProducts;

  try {
    savedPlan = JSON.parse(localStorage.getItem(planKey) || "null");
    savedProducts = JSON.parse(localStorage.getItem(productsKey) || "null");
  } catch (error) {
    console.error("Lokālo datu ielādes kļūda:", error);
  }

   setMealPlan(
   savedPlan &&
   typeof savedPlan === "object" &&
   !Array.isArray(savedPlan)
   ? {
       Brokastis: [],
       Pusdienas: [],
       Vakariņas: [],
       Deserts: [],
       Ciemos: [],
       Cits: [],
       ...savedPlan,
     }
   : {
       Brokastis: [],
       Pusdienas: [],
       Vakariņas: [],
       Deserts: [],
       Ciemos: [],
       Cits: [],
     }
 );

  setMealProducts(
    savedProducts &&
    typeof savedProducts === "object" &&
    !Array.isArray(savedProducts)
      ? savedProducts
      : {}
  );

  let hiddenProducts = {};

try {
  hiddenProducts = JSON.parse(
    localStorage.getItem(
      getHiddenAccessoryStorageKey(userId, databaseId)
    ) || "{}"
  );
} catch (error) {
  console.error(error);
}

setHiddenAccessoryProducts(
  hiddenProducts &&
  typeof hiddenProducts === "object" &&
  !Array.isArray(hiddenProducts)
    ? hiddenProducts
    : {}
);

  loadedStorageKeyRef.current = `${userId}_${databaseId}`;
  setLocalDataReady(true);

}, [session?.user?.id, databaseId]);

// Saglabājam aktīvo ēdienkarti
useEffect(() => {
  const userId = session?.user?.id;

  if (!userId || !databaseId || !localDataReady) return;

  const storageKey = `${userId}_${databaseId}`;

  if (loadedStorageKeyRef.current !== storageKey) return;

  localStorage.setItem(
    getMealPlanStorageKey(userId, databaseId),
    JSON.stringify(mealPlan)
  );

}, [mealPlan, session?.user?.id, databaseId, localDataReady]);

// Saglabājam individuālos iepirkumu saraksta produktus
useEffect(() => {
  const userId = session?.user?.id;

  if (!userId || !databaseId || !localDataReady) return;

  const storageKey = `${userId}_${databaseId}`;

  if (loadedStorageKeyRef.current !== storageKey) return;

  localStorage.setItem(
    getMealProductsStorageKey(userId, databaseId),
    JSON.stringify(mealProducts)
  );

}, [mealProducts, session?.user?.id, databaseId, localDataReady]);

// Saglabājam paslēptos piedevu un salātu produktus
useEffect(() => {
  const userId = session?.user?.id;

  if (!userId || !databaseId || !localDataReady) return;

  const storageKey = `${userId}_${databaseId}`;

  if (loadedStorageKeyRef.current !== storageKey) return;

  localStorage.setItem(
    getHiddenAccessoryStorageKey(userId, databaseId),
    JSON.stringify(hiddenAccessoryProducts)
  );

}, [
  hiddenAccessoryProducts,
  session?.user?.id,
  databaseId,
  localDataReady
]);

function toggleTag(tag) {
  if (selectedTags.includes(tag)) {
    setSelectedTags(
      selectedTags.filter((t) => t !== tag)
    );
    return;
  }

  let newTags = [...selectedTags];

  // Salds/Sāļš
  if (tag === "Salds") {
    newTags = newTags.filter(
      (t) => t !== "Sāļš"
    );
  }

  if (tag === "Sāļš") {
    newTags = newTags.filter(
      (t) => t !== "Salds"
    );
  }

  // Silts/Auksts
  if (tag === "Silts") {
    newTags = newTags.filter(
      (t) => t !== "Auksts"
    );
  }

  if (tag === "Auksts") {
    newTags = newTags.filter(
      (t) => t !== "Silts"
    );
  }

  // Olas / Maize / Pankūkas / Biezpiens

if (tag === "Olas") {
  newTags = newTags.filter(
    (t) =>
      t !== "Maize" &&
      t !== "Pankūkas" &&
      t !== "Biezpiens"
  );
}

if (tag === "Maize") {
  newTags = newTags.filter(
    (t) =>
      t !== "Olas" &&
      t !== "Pankūkas" &&
      t !== "Biezpiens"
  );
}

if (tag === "Pankūkas") {
  newTags = newTags.filter(
    (t) =>
      t !== "Olas" &&
      t !== "Maize" &&
      t !== "Biezpiens"
  );
}

if (tag === "Biezpiens") {
  newTags = newTags.filter(
    (t) =>
      t !== "Olas" &&
      t !== "Maize" &&
      t !== "Pankūkas"
  );
}

// Zupa / Nezupa

if (tag === "Zupa") {
  newTags = newTags.filter(
    (t) => t !== "Nezupa"
  );
}

if (tag === "Nezupa") {
  newTags = newTags.filter(
    (t) => t !== "Zupa"
  );
}

if (tag === "Vista") {
  newTags = newTags.filter(
    (t) =>
      t !== "Cūka" &&
      t !== "Liellops" &&
      t !== "Zivs"
  );
}

if (tag === "Cūka") {
  newTags = newTags.filter(
    (t) =>
      t !== "Vista" &&
      t !== "Liellops" &&
      t !== "Zivs"
  );
}

if (tag === "Liellops") {
  newTags = newTags.filter(
    (t) =>
      t !== "Vista" &&
      t !== "Cūka" &&
      t !== "Zivs"
  );
}

if (tag === "Zivs") {
  newTags = newTags.filter(
    (t) =>
      t !== "Vista" &&
      t !== "Cūka" &&
      t !== "Liellops"
  );
}

  setSelectedTags([...newTags, tag]);
}

function resetMealForm() {
  setEditingMeal(null);
  setNewMealName("");
  setNewMealTypes([]);
  setNewMealSelectedTags([]);
  setNewMealImage(null);
  setHasSides(false);
  setHasSalads(false);
  setNewMealProducts([]);
}

async function saveMealPlan() {

  const hasMeals =
    Object.values(mealPlan)
      .some((list) => list.length > 0);

  if (!hasMeals) {
    alert("Ēdienkarte ir tukša");
    return;
  }

  const { error } =
    await supabase
      .from("meal_plans")
      .insert([
        {
          plan: mealPlan,
          database_id: databaseId
        },
      ]);

  if (error) {
    console.log(error);
    alert("Kļūda saglabājot");
    return;
  }

  await loadMealPlans();

  alert("Ēdienkarte saglabāta");
}

function toggleNewMealTag(tag) {
  if (newMealSelectedTags.includes(tag)) {
    setNewMealSelectedTags(
      newMealSelectedTags.filter(
        (t) => t !== tag
      )
    );
    return;
  }

  let newTags = [...newMealSelectedTags];

  // Salds / Sāļš

  if (tag === "Salds") {
    newTags = newTags.filter(
      (t) => t !== "Sāļš"
    );
  }

  if (tag === "Sāļš") {
    newTags = newTags.filter(
      (t) => t !== "Salds"
    );
  }

  // Silts / Auksts

  if (tag === "Silts") {
    newTags = newTags.filter(
      (t) => t !== "Auksts"
    );
  }

  if (tag === "Auksts") {
    newTags = newTags.filter(
      (t) => t !== "Silts"
    );
  }

  // Zupa / Nezupa

  if (tag === "Zupa") {
    newTags = newTags.filter(
      (t) => t !== "Nezupa"
    );
  }

  if (tag === "Nezupa") {
    newTags = newTags.filter(
      (t) => t !== "Zupa"
    );
  }

  setNewMealSelectedTags([
    ...newTags,
    tag,
  ]);
}

async function uploadImage(file) {
  if (!file) return "";

  const fileName =
    `${Date.now()}-${file.name}`;

  const { error } = await supabase
    .storage
    .from("meal-images")
    .upload(fileName, file);

  if (error) {
    console.log(error);
    return "";
  }

  const { data } = supabase
    .storage
    .from("meal-images")
    .getPublicUrl(fileName);

  return data.publicUrl;
}

async function saveMeal() {
 
let imageUrl = "";

if (
 (
 hasNonDessertType &&
 !newMealTypes.includes("Cits") &&
 newMealSelectedTags.length === 0
 ) ||
 !newMealImage
) {
 setShowSaveWarning(true);
 return;
}

if (newMealImage) {
  imageUrl = await uploadImage(
    newMealImage
  );
}

  if (!newMealName || newMealTypes.length === 0) {
    alert("Norādi nosaukumu un ēdienreizi");
    return;
  }

const { data, error } = await supabase
  .from("meals")
  .insert([
    {
      name: newMealName,
      meal_types: newMealTypes,
      image_url: imageUrl,
      has_sides: hasSides,
      has_salads: hasSalads,
      database_id: databaseId,
    },
  ])
  .select()
  .single();

  console.log(data);
  console.log(error);

  if (error) {
    alert("Kļūda saglabājot");
    return;
  }

  if (newMealSelectedTags.length > 0) {
  const tagRows =
    newMealSelectedTags.map((tag) => ({
      meal_id: data.id,
tag,
database_id: databaseId,
    }));

  const {
    error: tagError,
  } = await supabase
    .from("meal_tags")
    .insert(tagRows);

  if (tagError) {
    console.log(tagError);
  }
}

const validProducts =
 newMealProducts.filter(
  p => p.trim() !== ""
 );

if (validProducts.length > 0) {

 const { data: savedProducts, error: productsError } =
 await supabase
 .from("meal_products")
 .insert(
 validProducts.map(product => ({
 meal_id: data.id,
 product_name: product.trim(),
 database_id: databaseId,
 }))
 )
 .select();

 if (productsError) {
   console.error(
     "Produktu saglabāšanas kļūda:",
     productsError
   );

   alert(
     "Ēdiens saglabāts, bet produktus neizdevās saglabāt: " +
     productsError.message
   );

   return;
 }

 console.log(
   "Veiksmīgi saglabātie produkti:",
   savedProducts
 );

}

await loadMeals();

alert(
 newMealTypes.includes("Cits")
 ? "Prece pievienota!"
 : "Ēdiens saglabāts!"
);

setNewMealName("");
setNewMealTypes([]);
setNewMealSelectedTags([]);
setNewMealImage(null);
setNewMealProducts([]);
setHasSides(false);
setHasSalads(false);
setCurrentPage("home");
setEditingMeal(null);
}

async function forceSaveMeal() {
  setShowSaveWarning(false);

  let imageUrl = "";

  if (newMealImage) {
    imageUrl = await uploadImage(
      newMealImage
    );
  }

  const { data, error } =
    await supabase
      .from("meals")
      .insert([
        {
          name: newMealName,
          meal_types: newMealTypes,
          image_url: imageUrl,
          has_sides: hasSides,
          has_salads: hasSalads,
          database_id: databaseId,
        },
      ])
      .select()
      .single();

  if (error) {
    alert("Kļūda saglabājot");
    return;
  }

  if (newMealSelectedTags.length > 0) {
    const tagRows =
      newMealSelectedTags.map(
        (tag) => ({
          meal_id: data.id,
tag,
database_id: databaseId,
        })
      );

    await supabase
      .from("meal_tags")
      .insert(tagRows);
  }

const validProducts =
 newMealProducts.filter(
  p => p.trim() !== ""
 );

if (validProducts.length > 0) {
 await supabase
  .from("meal_products")
  .insert(
   validProducts.map(
    product => ({
     meal_id: data.id,
     product_name: product,
     database_id: databaseId,
    })
   )
  );
}

  await loadMeals();

alert(
 newMealTypes.includes("Cits")
 ? "Prece pievienota!"
 : "Ēdiens saglabāts!"
);

  setNewMealName("");
  setNewMealTypes([]);
  setNewMealSelectedTags([]);
  setNewMealImage(null);
setNewMealProducts([]);
setHasSides(false);
  setHasSalads(false);
  setCurrentPage("home");
  setEditingMeal(null);
}

async function updateMeal() {
  if (!editingMeal?.id || !databaseId) {
    alert("Kļūda: nav atrasts ēdiens vai datubāze");
    return;
  }

  // 1. Pārbaudām ievadītos datus
  if (!newMealName.trim() || newMealTypes.length === 0) {
    alert("Norādi ēdiena nosaukumu un ēdienreizi");
    return;
  }

  // 2. Atrodam rediģējamo ēdienu
  const { data: existingMeal, error: findError } =
    await supabase
      .from("meals")
      .select("*")
      .eq("id", editingMeal.id)
      .eq("database_id", databaseId)
      .single();

  if (findError || !existingMeal) {
    console.error("Ēdiena atrašanas kļūda:", findError);
    alert("Neizdevās atrast rediģējamo ēdienu");
    return;
  }

  // 3. Saglabājam jauno attēlu, ja tas ir mainīts
  let imageUrl = existingMeal.image_url;

  if (newMealImage) {
    const uploadedUrl = await uploadImage(newMealImage);

    if (!uploadedUrl) {
      alert("Neizdevās augšupielādēt attēlu");
      return;
    }

    imageUrl = uploadedUrl;
  }

  // 4. Atjauninām ēdiena pamatinformāciju
  const { error: mealError } = await supabase
    .from("meals")
    .update({
      name: newMealName.trim(),
      meal_types: newMealTypes,
      image_url: imageUrl,
      has_sides: hasSides,
      has_salads: hasSalads,
    })
    .eq("id", existingMeal.id)
    .eq("database_id", databaseId);

  if (mealError) {
    console.error("Ēdiena saglabāšanas kļūda:", mealError);
    alert("Neizdevās saglabāt ēdienu");
    return;
  }

  // 5. Atjauninām filtrus
  const { error: deleteTagsError } = await supabase
    .from("meal_tags")
    .delete()
    .eq("meal_id", existingMeal.id)
    .eq("database_id", databaseId);

  if (deleteTagsError) {
    console.error("Filtru dzēšanas kļūda:", deleteTagsError);
    alert("Neizdevās atjaunināt filtrus");
    return;
  }

  if (newMealSelectedTags.length > 0) {
    const { error: insertTagsError } = await supabase
      .from("meal_tags")
      .insert(
        newMealSelectedTags.map(tag => ({
          meal_id: existingMeal.id,
          tag,
          database_id: databaseId,
        }))
      );

    if (insertTagsError) {
      console.error("Filtru saglabāšanas kļūda:", insertTagsError);
      alert("Neizdevās saglabāt filtrus");
      return;
    }
  }

  // 6. Sagatavojam produktu sarakstu
  const validProducts = newMealProducts
    .map(product => product.trim())
    .filter(product => product !== "");

  // 7. Dzēšam iepriekšējos receptes produktus
  const { error: deleteProductsError } = await supabase
    .from("meal_products")
    .delete()
    .eq("meal_id", existingMeal.id)
    .eq("database_id", databaseId);

  if (deleteProductsError) {
    console.error(
      "Produktu dzēšanas kļūda:",
      deleteProductsError
    );
    alert("Neizdevās atjaunināt receptes produktus");
    return;
  }

  // 8. Saglabājam jaunos receptes produktus
  if (validProducts.length > 0) {
    const { error: insertProductsError } = await supabase
      .from("meal_products")
      .insert(
        validProducts.map(product => ({
          meal_id: existingMeal.id,
          product_name: product,
          database_id: databaseId,
        }))
      );

    if (insertProductsError) {
      console.error(
        "Produktu saglabāšanas kļūda:",
        insertProductsError
      );
      alert(
        "Neizdevās saglabāt jaunos produktus. " +
        "Pārbaudi recepti pirms atkārtotas saglabāšanas."
      );
      return;
    }
  }

  // 9. Ielādējam atjauninātos ēdienus
  await loadMeals();

  // 10. Aizveram rediģēšanas logu
  setShowEditPopup(false);
  resetMealForm();

  alert("Ēdiens veiksmīgi atjaunināts!");
}

async function deleteMeal() {

 const { data: existingMeal } =
 await supabase
 .from("meals")
 .select("*")
 .eq("name", editingMeal.name)
.single();

 if (!existingMeal) return;

 await supabase
 .from("meal_tags")
 .delete()
 .eq("meal_id", existingMeal.id);

 await supabase
.from("meals")
 .delete()
 .eq("id", existingMeal.id);

 await loadMeals();

 setShowEditPopup(false);

resetMealForm();

}

function addToMealPlan(meal) {
 const type = meal.selectedMealType;

 const mealToAdd = {
  ...meal,
  products:
   type === "Cits"
    ? [meal.name]
    : meal.products || [],
 };

 setMealPlan((current) => {
  const alreadyExists =
   current[type].some(
    (m) => m.id === meal.id
   );

  if (alreadyExists) {
   return current;
  }

  return {
   ...current,
   [type]: [
    ...current[type],
    mealToAdd
   ],
  };
 });
}

function removeFromMealPlan(mealType, mealName) {

  const mealTypeNames = {
    Brokastis: "Brokastu",
    Pusdienas: "Pusdienu",
    Vakariņas: "Vakariņu",
    Deserts: "Desertu",
    Ciemos: "Ciemos",
  };

  const confirmText =
    mealType === "Cits"
      ? `Izņemt ${mealName} no saraksta?`
      : `Izņemt ${mealName} no ${
          mealTypeNames[mealType] || mealType
        } saraksta?`;

  const confirmed = window.confirm(confirmText);

  if (!confirmed) return;

  const removedMeal = mealPlan[mealType]?.find(
    meal => meal.name === mealName
  );

  if (!removedMeal) return;

  const updatedPlan = {
    ...mealPlan,

    [mealType]: mealPlan[mealType].filter(
      meal => meal.id !== removedMeal.id
    ),
  };

  setMealPlan(updatedPlan);

  // Pārbaudām, vai ēdiens vēl ir citā ēdienreizē
  const stillInPlan = Object.values(updatedPlan)
    .flat()
    .some(meal => meal.id === removedMeal.id);

  // Ja ēdiens vairs nav ēdienkartē,
  // izdzēšam tā individuālos produktus
  if (!stillInPlan) {

    setMealProducts(current => {
      const updated = { ...current };

      delete updated[removedMeal.id];

      return updated;
    });

    // Atjaunojam paslēptos piedevu
    // un salātu produktus šim ēdienam
    setHiddenAccessoryProducts(current => {
      const updated = { ...current };

      Object.keys(updated).forEach(key => {
        if (key.startsWith(`${removedMeal.id}|`)) {
          delete updated[key];
        }
      });

      return updated;
    });
  }
}

function addTemplateProduct() {
 setNewMealProducts([
  ...newMealProducts,
  ""
 ]);
}

function updateTemplateProduct(
 index,
 value
) {
 setNewMealProducts(
  newMealProducts.map(
   (product, i) =>
    i === index
 ? capitalizeFirst(value)
 : product

  )
 );
}

function removeTemplateProduct(
 index
) {
 setNewMealProducts(
  newMealProducts.filter(
   (_, i) => i !== index
  )
 );
}

function addMealProduct(meal) {
 setMealProducts(current => ({
   ...current,
   [meal.id]: [
     ...(
       current[meal.id] ??
       (
         meal.products?.length
           ? meal.products
           : []
       )
     ),
     ""
   ]
 }));
}

function updateMealProduct(meal, index, value) {
 setMealProducts(current => {
   const existingProducts =
     current[meal.id] ??
     (
       meal.products?.length
         ? meal.products
         : [""]
     );

   return {
     ...current,
     [meal.id]: existingProducts.map(
       (product, i) =>
         i === index
           ? capitalizeFirst(value)
           : product
     )
   };
 });
}

function removeMealProduct(meal, index) {
 setMealProducts(current => ({
   ...current,
   [meal.id]: (
     current[meal.id] ??
     (
       meal.products?.length
         ? meal.products
         : [""]
     )
   ).filter((_, i) => i !== index)
 }));
}

function removeAccessoryProduct(
  meal,
  category,
  accessoryName,
  product
) {
  const key = [
    meal.id,
    category,
    accessoryName,
    normalizeProductName(product),
  ].join("|");

  setHiddenAccessoryProducts(current => ({
    ...current,
    [key]: true,
  }));
}

async function deleteMealPlan(id) {

  const { error } =
    await supabase
      .from("meal_plans")
      .delete()
      .eq("id", id);

  if (error) {
    console.log(error);
    alert("Kļūda dzēšot");
    return;
  }

  await loadMealPlans();
}

async function loadUserDatabases(userId, userEmail) {

  const { data, error } =
    await supabase
      .from("user_databases")
      .select("*")
      .eq("user_id", userId);

  if (error) {
    console.log(error);
    setLoadingDatabase(false);
    return;
  }

  setHasDatabase(data.length > 0);

console.log(
 "EMAIL:",
 userEmail
);

console.log(
 "OWNER:",
 OWNER_EMAIL
);

if (
 data.length === 0 &&
 userEmail === OWNER_EMAIL
) {
 
 const { error: insertError } =
 await supabase
 .from("user_databases")
 .insert([
  {
   user_id: userId,
   database_id: 1,
  },
 ]);

 return loadUserDatabases(
  userId,
  userEmail
 );
}

  if (data.length > 0) {

    const dbId =
      data[0].database_id;

    setDatabaseId(dbId);

    await loadDatabaseInfo(dbId);
  }

  setLoadingDatabase(false);
}

async function loadDatabaseInfo(id) {

  const { data, error } =
    await supabase
      .from("meal_databases")
      .select("*")
      .eq("id", id)
      .single();

  if (error) {
    console.log(error);
    return;
  }

  setDatabaseName(data.name);
}

async function toggleShoppingFlag(meal, product, index) {
  const productName = product.trim();
  const normalizedName = normalizeProductName(productName);

  if (!normalizedName || !databaseId) return;

  const existingItems = shoppingItems.filter(
    item =>
      normalizeProductName(item.product_name) === normalizedName
  );

  if (existingItems.length > 0) {
    const { error } = await supabase
      .from("shopping_items")
      .delete()
      .eq("database_id", databaseId)
      .in(
        "id",
        existingItems.map(item => item.id)
      );

    if (error) {
      console.error("Atzīmes noņemšanas kļūda:", error);
      alert("Neizdevās noņemt atzīmi");
      return;
    }
  } else {
    const { error } = await supabase
      .from("shopping_items")
      .insert([
        {
          database_id: databaseId,
          product_name: capitalizeFirst(productName),
          meal_id: null,
        }
      ]);

    if (error) {
  if (error.code === "23505") {
    await loadShoppingItems();
    return;
  }

  console.error("Produkta atzīmēšanas kļūda:", error);
  alert("Neizdevās atzīmēt produktu");
  return;
}
  }

  await loadShoppingItems();
}

async function deleteShoppingItem(id) {

  if (!databaseId) return;

  // Uzreiz noņemam preci no ekrāna
  setShoppingItems(current =>
    current.filter(item => item.id !== id)
  );

  // Dzēšam preci Supabase
  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("id", id)
    .eq("database_id", databaseId);

  if (error) {
    console.error("Produkta dzēšanas kļūda:", error);

    // Kļūdas gadījumā atjaunojam sarakstu
    await loadShoppingItems();

    alert("Neizdevās izdzēst produktu");
    return;
  }

  // Pēc veiksmīgas dzēšanas sarakstu
  // atkārtoti neielādējam.
  // Realtime sinhronizācija jau darbojas.
}

async function addShoppingItem() {
  const productName = newShoppingItem.trim();

  if (!productName || !databaseId) return;

  const normalizedName = normalizeProductName(productName);

  // Pārbaudām, vai produkts jau ir sarakstā
  const alreadyExists = shoppingItems.some(
    item =>
      normalizeProductName(item.product_name) ===
      normalizedName
  );

  if (alreadyExists) {
    alert("Šis produkts jau ir sarakstā");
    return;
  }

  const { error } = await supabase
    .from("shopping_items")
    .insert([
      {
        database_id: databaseId,
        product_name: capitalizeFirst(productName),
        meal_id: null,
      }
    ]);

  if (error) {
    // 23505 = PostgreSQL unikālā ierobežojuma pārkāpums
    if (error.code === "23505") {
      alert("Šis produkts jau ir sarakstā");
      await loadShoppingItems();
      return;
    }

    console.error("Produkta pievienošanas kļūda:", error);
    alert("Neizdevās pievienot produktu");
    return;
  }

  setNewShoppingItem("");
  await loadShoppingItems();
}

async function loadShoppingItems() {
 if (!databaseId) return;

 const { data, error } = await supabase
   .from("shopping_items")
   .select("*")
   .eq("database_id", databaseId)
   .order("created_at", {
     ascending: false
   });

 if (error) {
   console.error(
     "Iepirkumu saraksta ielādes kļūda:",
     error
   );
   return;
 }

 setShoppingItems(data || []);
}

async function loadMealPlans() {

if (!databaseId) return;

  const { data, error } =
    await supabase
      .from("meal_plans")
.select("*")
.eq(
  "database_id",
  databaseId
)
.order("id", {
        ascending: false,
      });

  if (error) {
    console.log(error);
    return;
  }

  setSavedMealPlans(data);
}

async function loadMeals() {
if (!databaseId) return;

const {
  data: mealsData,
  error: mealsError
} =
  await supabase
    .from("meals")
    .select("*")
    .eq(
      "database_id",
      databaseId
    );

  if (mealsError) {
    console.log(mealsError);
    return;
  }

const {
  data: tagsData,
  error: tagsError
} =
  await supabase
    .from("meal_tags")
    .select("*")
    .eq(
      "database_id",
      databaseId
    );

  if (tagsError) {
    console.log(tagsError);
    return;
  }

  const {
 data: mealProductsData,
 error: mealProductsError
} =
 await supabase
 .from("meal_products")
 .select("*")
 .eq(
  "database_id",
  databaseId
 );

if (mealProductsError) {
 console.log(mealProductsError);
 return;
}

const { data: sidesData } =
  await supabase
    .from("meal_sides")
    .select("*")
    .eq(
      "database_id",
      databaseId
    );

const { data: saladsData } =
  await supabase
    .from("meal_salads")
    .select("*")
    .eq(
      "database_id",
      databaseId
    );

setAllSides(
  [...new Set(
    (sidesData || []).map(
      side => side.side_name
    )
  )]
);

setAllSalads(
  [...new Set(
    (saladsData || []).map(
      salad => salad.salad_name
    )
  )]
);

// Piedevu produktu saraksti
const sidesProductsMap = {};

(sidesData || []).forEach(side => {

  const existing =
    sidesProductsMap[side.side_name] || [];

  const incoming =
    Array.isArray(side.products)
      ? side.products
      : [];

  sidesProductsMap[side.side_name] =
    Array.from(
      new Map(
        [...existing, ...incoming]
          .map(product => product.trim())
          .filter(Boolean)
          .map(product => [
            normalizeProductName(product),
            product
          ])
      ).values()
    );

});

setSideProducts(sidesProductsMap);

// Salātu produktu saraksti
const saladsProductsMap = {};

(saladsData || []).forEach(salad => {

  const existing =
    saladsProductsMap[salad.salad_name] || [];

  const incoming =
    Array.isArray(salad.products)
      ? salad.products
      : [];

  saladsProductsMap[salad.salad_name] =
    Array.from(
      new Map(
        [...existing, ...incoming]
          .map(product => product.trim())
          .filter(Boolean)
          .map(product => [
            normalizeProductName(product),
            product
          ])
      ).values()
    );

});

setSaladProducts(saladsProductsMap);

 const formattedMeals = mealsData.map(
 (meal) => ({
 id: meal.id,
 name: meal.name,
 types: meal.meal_types || [],

      tags: tagsData
        .filter(
          (tag) =>
            tag.meal_id === meal.id
        )
        .map((tag) => tag.tag),

      image: meal.image_url,

        hasSides: meal.has_sides,
        hasSalads: meal.has_salads,

        products:
 meal.meal_types?.includes("Cits")
  ? [meal.name]
  : (
     mealProductsData
      ?.filter(
       product =>
        product.meal_id === meal.id
      )
      .map(
       product => product.product_name
      ) || []
    ),
    })
  );



  setMeals(formattedMeals);
setMealPlan(currentPlan => {
  let hasChanges = false;

  const updatedPlan = Object.fromEntries(
    Object.entries(currentPlan).map(([type, planMeals]) => [
      type,
      planMeals.map(planMeal => {
        const updatedMeal = formattedMeals.find(
          meal => meal.id === planMeal.id
        );

        if (!updatedMeal) return planMeal;

        if (
          planMeal.name === updatedMeal.name &&
          JSON.stringify(planMeal.products ?? []) ===
          JSON.stringify(updatedMeal.products ?? [])
        ) {
          return planMeal;
        }

        hasChanges = true;

        return {
          ...planMeal,
          name: updatedMeal.name,
          products: updatedMeal.products,
        };
      }),
    ])
  );

  return hasChanges ? updatedPlan : currentPlan;
});  
}

useEffect(() => {

  if (!databaseId) return;

  loadMeals();

}, [databaseId]);

useEffect(() => {

  if (!databaseId) return;

  loadMealPlans();

}, [databaseId]);

useEffect(() => {
 if (!databaseId) {
   setShoppingItems([]);
   return;
 }

 // Sākotnēji ielādējam produktus
 loadShoppingItems();

 // Pieslēdzam reāllaika sinhronizāciju
const channel = supabase
  .channel(`shopping_items_${databaseId}`)

  // Pievienošana un rediģēšana
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "shopping_items",
      filter: `database_id=eq.${databaseId}`,
    },
    () => {
      loadShoppingItems();
    }
  )

  .on(
    "postgres_changes",
    {
      event: "UPDATE",
      schema: "public",
      table: "shopping_items",
      filter: `database_id=eq.${databaseId}`,
    },
    () => {
      loadShoppingItems();
    }
  )

  // Dzēšana bez database_id filtra
  .on(
    "postgres_changes",
    {
      event: "DELETE",
      schema: "public",
      table: "shopping_items",
    },
    () => {
      loadShoppingItems();
    }
  )

  .subscribe();

 // Atvienojam kanālu, kad mainās datubāze
 // vai komponents tiek aizvērts
 return () => {
   supabase.removeChannel(channel);
 };
}, [databaseId]);

useEffect(() => {

  const getSession = async () => {

    const {
      data: { session }
    } = await supabase.auth.getSession();

    setSession(session);

    if (!session) {
  setLoadingDatabase(false);
  setLoadingSession(false);
  return;
}

    if (session) {
    await checkInvites(session);
    }

    if (session) {
      await loadUserDatabases(
        session.user.id,
      session.user.email);
    }

setLoadingSession(false);

  };

  getSession();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(
  async (_event, session) => {

    setSession(session);

    if (session) {

      await checkInvites(session);

      await loadUserDatabases(
        session.user.id,
        session.user.email
      );

    }
    setLoadingSession(false);
  }
  
);

  return () => {
    subscription.unsubscribe();
  };

}, []);

useEffect(() => {

  if (!databaseId) return;

  loadSentInvites();

}, [databaseId]);

useEffect(() => {
  if (
    showEditPopup &&
    editTextareaRef.current
  ) {
    const textarea =
      editTextareaRef.current;

    textarea.style.height = "auto";
    textarea.style.height =
      textarea.scrollHeight + "px";
  }
}, [showEditPopup, newMealName]);

const filteredMeals = meals.filter((meal) => {

 if (!meal.types.includes(mealType))
   return false;

 const tagMatch = selectedTags.every((tag) =>
   meal.tags.includes(tag)
 );

 const searchMatch =
   meal.name
     .toLowerCase()
     .includes(
       searchText.toLowerCase()
     );

 return tagMatch && searchMatch;
});

async function createTemplateDatabase() {

 const { data: newDatabase, error } =
  await supabase
   .from("meal_databases")
   .insert([
    {
     name: "Izmailovi"
    }
   ])
   .select()
   .single();

 if (error) {
  alert("Kļūda");
  return;
 }

 const newDatabaseId =
  newDatabase.id;

 await supabase
  .from("user_databases")
  .insert([
   {
    user_id: session.user.id,
    database_id: newDatabaseId,
   },
  ]);

 const { data: meals } =
  await supabase
   .from("meals")
   .select("*")
   .eq(
    "database_id",
    TEMPLATE_DATABASE_ID
   );

 const { data: tags } =
  await supabase
   .from("meal_tags")
   .select("*")
   .eq(
    "database_id",
    TEMPLATE_DATABASE_ID
   );

 const { data: sides } =
  await supabase
   .from("meal_sides")
   .select("*")
   .eq(
    "database_id",
    TEMPLATE_DATABASE_ID
   );

 const { data: salads } =
  await supabase
   .from("meal_salads")
   .select("*")
   .eq(
    "database_id",
    TEMPLATE_DATABASE_ID
   );

 const mealIdMap = {};

 for (const meal of meals || []) {

  const { data: insertedMeal } =
   await supabase
    .from("meals")
    .insert([
     {
      name: meal.name,
      meal_types: meal.meal_types,
      image_url: meal.image_url,
      has_sides: meal.has_sides,
      has_salads: meal.has_salads,
      database_id: newDatabaseId,
     },
    ])
    .select()
    .single();

  mealIdMap[meal.id] =
   insertedMeal.id;
 }

 for (const tag of tags || []) {

  const newMealId =
   mealIdMap[tag.meal_id];

  if (!newMealId) continue;

  await supabase
   .from("meal_tags")
   .insert([
    {
     meal_id: newMealId,
     tag: tag.tag,
     database_id: newDatabaseId,
    },
   ]);
 }

 if (sides?.length) {

  await supabase
   .from("meal_sides")
   .insert(
    sides.map(side => ({
     side_name: side.side_name,
     database_id: newDatabaseId,
    }))
   );
 }

 if (salads?.length) {

  await supabase
   .from("meal_salads")
   .insert(
    salads.map(salad => ({
     salad_name: salad.salad_name,
     database_id: newDatabaseId,
    }))
   );
 }

 setShowCreateDbPopup(false);

 setHasDatabase(true);
 setDatabaseId(newDatabaseId);

 await loadUserDatabases(
  session.user.id,
  session.user.email
 );

 setCurrentPage("home");
}

async function checkInvites(session) {

  const { data } =
    await supabase
      .from("database_invites")
      .select("*")
      .eq(
        "invited_email",
        session.user.email
      )
      .eq(
        "status",
        "pending"
      );

  setPendingInvites(data || []);
}

async function createDatabase() {

if (!newDatabaseName.trim()) {
  alert("Ievadi nosaukumu");
  return;
}

  const { data, error } =
    await supabase
      .from("meal_databases")
      .insert([
        {
          name:
            newDatabaseName
        },
      ])
      .select()
      .single();

  if (error) {
    console.log(error);
    return;
  }

  await supabase
    .from("user_databases")
    .insert([
      {
        user_id:
          session.user.id,

        database_id:
          data.id,
      },
    ]);

  setHasDatabase(true);
  setDatabaseId(data.id);
  await loadDatabaseInfo(data.id);
  setCurrentPage("addMeal");
  setNewDatabaseName("");
setShowCreateNamePopup(false);
}

async function addNewSide() {
  const sideName = prompt(
    "Piedevas nosaukums"
  );

  if (!sideName) return;

await supabase
  .from("meal_sides")
  .insert([
    {
      side_name: capitalizeFirst(sideName),
      database_id: databaseId,
    },
  ]);

  loadMeals();
}

async function deleteSide(sideName) {
  await supabase
    .from("meal_sides")
    .delete()
    .eq("side_name", sideName);

  setSelectedSideItem(null);

  loadMeals();
}

async function removeDatabase() {

await supabase
  .from("database_invites")
  .update({
    status: "declined"
  })
  .eq(
    "invited_email",
    session.user.email
  )
  .eq(
    "database_id",
    databaseId
  );

  await supabase
    .from("user_databases")
    .delete()
    .eq(
      "user_id",
      session.user.id
    )
    .eq("database_id", databaseId);

  setHasDatabase(false);
  setDatabaseId(null);
  setDatabaseName("");
  setCurrentPage("mealPlans");
}

function addSideProduct() {
  setSideProducts(current => ({
    ...current,
    [selectedSideItem]: [
      ...(current[selectedSideItem] || []),
      ""
    ]
  }));
}

function updateSideProduct(index, value) {
  setSideProducts(current => ({
    ...current,
    [selectedSideItem]:
      (current[selectedSideItem] || []).map(
        (product, i) =>
          i === index
            ? capitalizeFirst(value)
            : product
      )
  }));
}

function removeSideProduct(index) {
  setSideProducts(current => ({
    ...current,
    [selectedSideItem]:
      (current[selectedSideItem] || []).filter(
        (_, i) => i !== index
      )
  }));
}

async function openSideEditor(sideName) {

  if (!databaseId) return;

  const { data, error } = await supabase
    .from("meal_sides")
    .select("products")
    .eq("side_name", sideName)
    .eq("database_id", databaseId);

  if (error) {
    console.error(error);
    alert("Neizdevās ielādēt piedevas produktus");
    return;
  }

  const products = Array.from(
    new Map(
      (data || [])
        .flatMap(row => row.products || [])
        .map(product => product.trim())
        .filter(Boolean)
        .map(product => [
          normalizeProductName(product),
          product
        ])
    ).values()
  );

  setSideProducts(current => ({
    ...current,
    [sideName]: products,
  }));

  setSelectedSideItem(sideName);
}

async function saveSideProducts() {

  if (!selectedSideItem || !databaseId) return;

  const products = Array.from(
    new Map(
      (sideProducts[selectedSideItem] || [])
        .map(product => product.trim())
        .filter(Boolean)
        .map(product => [
          normalizeProductName(product),
          product
        ])
    ).values()
  );

  const { error } = await supabase
    .from("meal_sides")
    .update({ products })
    .eq("side_name", selectedSideItem)
    .eq("database_id", databaseId);

  if (error) {
    console.error(error);
    alert("Neizdevās saglabāt piedevas produktus");
    return;
  }

  await loadMeals();

  setSelectedSideItem(null);
}


async function renameSide(oldName) {
  const newName = prompt(
    "Jaunais nosaukums",
    oldName
  );

  if (!newName) return;

  await supabase
    .from("meal_sides")
    .update({
      side_name: capitalizeFirst(newName),
    })
    .eq("side_name", oldName);

  setSelectedSideItem(null);

  loadMeals();
}

async function deleteSalad(saladName) {
  await supabase
    .from("meal_salads")
    .delete()
    .eq("salad_name", saladName);

  setSelectedSaladItem(null);

  loadMeals();
}

function addSaladProduct() {
  setSaladProducts(current => ({
    ...current,
    [selectedSaladItem]: [
      ...(current[selectedSaladItem] || []),
      ""
    ]
  }));
}

function updateSaladProduct(index, value) {
  setSaladProducts(current => ({
    ...current,
    [selectedSaladItem]: (
      current[selectedSaladItem] || []
    ).map((product, i) =>
      i === index
        ? capitalizeFirst(value)
        : product
    )
  }));
}

function removeSaladProduct(index) {
  setSaladProducts(current => ({
    ...current,
    [selectedSaladItem]: (
      current[selectedSaladItem] || []
    ).filter((_, i) => i !== index)
  }));
}

async function openSaladEditor(saladName) {

  if (!databaseId) return;

  const { data, error } = await supabase
    .from("meal_salads")
    .select("products")
    .eq("salad_name", saladName)
    .eq("database_id", databaseId);

  if (error) {
    console.error(error);
    alert("Neizdevās ielādēt salātu produktus");
    return;
  }

  const products = Array.from(
    new Map(
      (data || [])
        .flatMap(row => row.products || [])
        .map(product => product.trim())
        .filter(Boolean)
        .map(product => [
          normalizeProductName(product),
          product
        ])
    ).values()
  );

  setSaladProducts(current => ({
    ...current,
    [saladName]: products,
  }));

  setSelectedSaladItem(saladName);
}

async function saveSaladProducts() {

  if (!selectedSaladItem || !databaseId) return;

  const products = Array.from(
    new Map(
      (saladProducts[selectedSaladItem] || [])
        .map(product => product.trim())
        .filter(Boolean)
        .map(product => [
          normalizeProductName(product),
          product
        ])
    ).values()
  );

  const { error } = await supabase
    .from("meal_salads")
    .update({ products })
    .eq("salad_name", selectedSaladItem)
    .eq("database_id", databaseId);

  if (error) {
    console.error(error);
    alert("Neizdevās saglabāt salātu produktus");
    return;
  }

  await loadMeals();

  setSelectedSaladItem(null);
}

async function renameSalad(oldName) {
  const newName = prompt(
    "Jaunais nosaukums",
    oldName
  );

  if (!newName) return;

  await supabase
    .from("meal_salads")
    .update({
      salad_name: capitalizeFirst(newName),
    })
    .eq("salad_name", oldName);

  setSelectedSaladItem(null);

  loadMeals();
}

async function addNewSalad() {
  const saladName = prompt(
    "Salātu nosaukums"
  );

  if (!saladName) return;

await supabase
  .from("meal_salads")
  .insert([
    {
      salad_name: capitalizeFirst(saladName),
      database_id: databaseId,
    },
  ]);

  loadMeals();
}

async function startEditMeal(meal) {
  setEditingMeal(meal);

  setNewMealName(meal.name);

  setNewMealTypes(meal.types || []);

  setNewMealSelectedTags(
    meal.tags || []
  );

  setHasSides(
    meal.hasSides || false
  );

  setHasSalads(
    meal.hasSalads || false
  );

  setNewMealProducts(
 meal.products || []
);

  setShowEditPopup(true);
}

if (
  loadingSession ||
  (session && loadingDatabase)
) {
  return (
    <div
      style={{
        maxWidth: "380px",
        margin: "0 auto",
        padding: "20px",
        textAlign: "center",
      }}
    >
      Ielādē...
    </div>
  );
}

if (!session) {

  return (
    <div
      style={{
        maxWidth: "380px",
        margin: "0 auto",
        padding: "20px",
      }}
    >

      <h1
        style={{
          textAlign: "center",
          marginBottom: "30px",
        }}
      >
        Ko ēdīsim?
      </h1>

      <button
        onClick={signInGoogle}
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: "12px",
          border: "2px solid #000",
          backgroundColor: "#fff",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: "pointer",
          color: "#000",
        }}
      >
        🔐 Pieslēgties ar Google
      </button>

    </div>
  );
}

if (pendingInvites.length > 0) {

  return (

    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          padding: "20px",
          border: "2px solid #000",
          borderRadius: "16px",
          backgroundColor: "#fff",
          color: "#000",
        }}    
      >

<h2
  style={{
    color: "#000",
    textAlign: "center",
    marginTop: 0,
  }}
>
  📨 Uzaicinājums
</h2>

<p
  style={{
    color: "#000",
    textAlign: "center",
    marginBottom: "8px",
  }}
>
  Saņemts uzaicinājums no
</p>

<p
  style={{
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  }}
>
  {pendingInvites[0].sender_email}
</p>

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "20px",
  }}
>
  <button
    onClick={() =>
      acceptInvite(
        pendingInvites[0]
      )
    }
    style={{
      padding: "14px",
      borderRadius: "12px",
      border: "3px solid #0D4715",
      backgroundColor: "#4CAF50",
      color: "#000",
      fontWeight: "bold",
      fontSize: "16px",
      cursor: "pointer",
    }}
  >
    ✅ Pieņemt
  </button>

  <button
    onClick={() =>
      declineInvite(
        pendingInvites[0]
      )
    }
    style={{
      padding: "14px",
      borderRadius: "12px",
      border: "3px solid #7F0000",
      backgroundColor: "#EF5350",
      color: "#000",
      fontWeight: "bold",
      fontSize: "16px",
      cursor: "pointer",
    }}
  >
    ❌ Atteikt
  </button>
</div>
    </div>
    </div>
  );
}

if (
  session &&
  !loadingDatabase &&
  !hasDatabase
) {
  return (
    <>
    <div
      style={{
        maxWidth: "380px",
        margin: "0 auto",
        padding: "20px",
      }}
    >

      <h1
        style={{
          textAlign: "center",
          marginBottom: "30px",
        }}
      >
        Ko ēdīsim?
      </h1>

      <button
        onClick={() =>
          setShowCreateDbPopup(true)
        }
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: "12px",
          border:
            "2px solid #000",
          backgroundColor:
            "#fff",
          fontWeight: "bold",
          color: "#000",
          fontSize: "18px",
        }}
      >
        ➕ Veidot jaunu datubāzi
      </button>

      <button
  onClick={signOut}
  style={{
    width: "100%",
    padding: "14px",
    marginTop: "12px",
    borderRadius: "12px",
    border: "2px solid #000",
    backgroundColor: "#fff",
    fontWeight: "bold",
    color: "#000",
    fontSize: "18px",
    cursor: "pointer",
  }}
>
  🚪 Iziet
</button>

    </div>
      {showCreateDbPopup && (
  <div
    onClick={() =>
      setShowCreateDbPopup(false)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor:
        "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 2000,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
        background: "#fff",
        padding: "16px",
        borderRadius: "16px",
        width: "90%",
        maxWidth: "320px",
      }}
    >

<h3
  style={{
    color: "#000",
    marginTop: 0,
    marginBottom: "12px",
    textAlign: "center",
  }}
>
  Jauna datubāze
</h3>

<button
 onClick={createTemplateDatabase}
 style={{
  width: "100%",
  padding: "14px",
  marginBottom: "12px",
  borderRadius: "12px",
  border: "2px solid #000",
  backgroundColor: "#fff",
  fontWeight: "bold",
  color: "#000",
  fontSize: "18px",
  cursor: "pointer",
 }}
>
 📦 Izmailovu sagatave
</button>

<button
 onClick={() => {
  setShowCreateDbPopup(false);
  setShowCreateNamePopup(true);
 }}
 style={{
  width: "100%",
  padding: "14px",
  borderRadius: "12px",
  border: "2px solid #000",
  backgroundColor: "#fff",
  fontWeight: "bold",
  color: "#000",
  fontSize: "18px",
  cursor: "pointer",
 }}
>
 ➕ Sava datubāze
</button>

    </div>
  </div>
)}

{showCreateNamePopup && (
 <div
  onClick={() =>
   setShowCreateNamePopup(false)
  }
  style={{
   position: "fixed",
   inset: 0,
   backgroundColor: "rgba(0,0,0,0.5)",
   display: "flex",
   justifyContent: "center",
   alignItems: "center",
   zIndex: 2000,
  }}
 >
  <div
   onClick={(e) =>
    e.stopPropagation()
   }
   style={{
    background: "#fff",
    padding: "16px",
    borderRadius: "16px",
    width: "90%",
    maxWidth: "320px",
   }}
  >

   <h3
    style={{
     color: "#000",
     textAlign: "center",
     marginTop: 0,
    }}
   >
    Jauna datubāze
   </h3>

   <input
    value={newDatabaseName}
    onChange={(e) =>
 setNewDatabaseName(
   capitalizeFirst(e.target.value)
 )
}
    placeholder="Datubāzes nosaukums"
    style={{
     width: "100%",
     padding: "12px",
     marginBottom: "12px",
     boxSizing: "border-box",
    }}
   />

   <button
    onClick={createDatabase}
    style={{
     width: "100%",
     padding: "14px",
     borderRadius: "12px",
     border: "2px solid #000",
     backgroundColor: "#fff",
     fontWeight: "bold",
     color: "#000",
     fontSize: "18px",
     cursor: "pointer",
    }}
   >
    ✅ Izveidot
   </button>

  </div>
 </div>
)}

</> 
  );
}

if (currentPage === "shopping") {
 return (
 <div
 style={{
 width: "100%",
 maxWidth: "100%",
 margin: "0 auto",
 padding: "12px",
 boxSizing: "border-box",
 }}
 >

     <TopNavigation />

     <div style={{ height: "10px" }} />

       <div
  style={{
    display: "flex",
    gap: "6px",
    marginBottom: "16px",
  }}
>
  <input
  type="text"
  value={newShoppingItem}
  onChange={(e) =>
    setNewShoppingItem(
      capitalizeFirst(e.target.value)
    )
  }
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      addShoppingItem();
    }
  }}
  placeholder="Pievienot preci"
  style={{
    flex: 1,
    minWidth: 0,
    height: "40px",
    padding: "8px",
    borderRadius: "8px",
    border: "2px solid #000",
    backgroundColor: "#fff",
    color: "#000",
    fontSize: "16px",
    boxSizing: "border-box",
  }}
/>

  <button
 onClick={addShoppingItem}
 style={{
  width: "40px",
  height: "40px",
  flexShrink: 0,
  padding: 0,
  borderRadius: "8px",
  border: "2px solid #1B5E20",
  backgroundColor: "#A5D6A7",
  color: "#1B5E20",
  fontWeight: "bold",
  fontSize: "18px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  lineHeight: 1,
}}
>
 ➕
</button>
</div>

{shoppingItems.length > 0 && (

<div
  style={{
    backgroundColor: "#F5F5F5",
    padding: "12px",
    borderRadius: "16px",
    border: "1px solid #E0E0E0",

    maxHeight: "calc(100dvh - 160px)",
    overflowY: "auto",
    overscrollBehavior: "contain",
    WebkitOverflowScrolling: "touch",
  }}
>

{shoppingItems.map(item => (
  <div
    key={item.id}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      marginBottom: "5px",
    }}
  >
    <div
      style={{
  flex: 1,
  minWidth: 0,
  height: "40px",
  padding: "8px",
  border: "2px solid #000",
  borderRadius: "8px",
  backgroundColor: "#fff",
  color: "#000",
  fontSize: "16px",
  lineHeight: "1.3",
  boxSizing: "border-box",
  display: "flex",
  alignItems: "center",
  overflowWrap: "anywhere",
}}
    >
      {item.product_name}
    </div>

    <button
      onClick={() => deleteShoppingItem(item.id)}
      style={{
        width: "40px",
        height: "40px",
        flexShrink: 0,
        padding: 0,
        borderRadius: "8px",
        border: "2px solid #B71C1C",
        backgroundColor: "#FFCDD2",
        color: "#B71C1C",
        fontWeight: "bold",
        fontSize: "16px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        lineHeight: 1,
      }}
    >
      ❌
    </button>
  </div>
))}

     </div>
)}
   </div>
 );
}

if (currentPage === "mealPlans") {
  return (
    <div
      style={{
        
        width: "100%",
        maxWidth: "100%",
        margin: "0 auto",
        padding: "12px",
        boxSizing: "border-box",
      }}
    >
<TopNavigation />

<div style={{ height: "10px" }} />

{savedMealPlans.length === 0 && (
  <p
    style={{
      textAlign: "center",
      color: "#666",
      fontSize: "16px",
      marginTop: "30px",
    }}
  >
    Nav saglabātu ēdienkaršu
  </p>
)}

<div
  style={{
    display: "flex",
    alignItems: "flex-start",
    overflowX: "auto",
    gap: "12px",
    scrollSnapType: "x mandatory",
    paddingBottom: "8px",
    paddingLeft: "5%",
    paddingRight: "5%",
    boxSizing: "border-box",
  }}
>

{savedMealPlans.map((plan) => (
<div
 key={plan.id}
 style={{
 minWidth: "90%",
 flexShrink: 0,
 scrollSnapAlign: "center",
 border: "2px solid #000",
 borderRadius: "12px",
 padding: "8px",
 position: "relative",
 backgroundColor: "#fff",
 }}
>
 <button
  onClick={() => deleteMealPlan(plan.id)}
style={{
  position: "absolute",
  top: "8px",
  right: "8px",
  width: "28px",
  height: "28px",
  borderRadius: "50%",
  border: "2px solid #7F0000",
  backgroundColor: "#EF5350",
  color: "#000",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  fontSize: "18px",
  fontWeight: "bold",
  lineHeight: 1,
}}
>
  <span
  style={{
    marginTop: "-2px",
  }}
>
  −
</span>
</button>

{Object.entries(plan.plan)
 .filter(([, meals]) => meals.length > 0)
 .sort(([typeA], [typeB]) => {
   const order = [
     "Brokastis",
     "Pusdienas",
     "Vakariņas",
     "Deserts",
     "Ciemos",
   ];

   return order.indexOf(typeA) - order.indexOf(typeB);
 })
 .map(([type, meals]) => (
    <div key={type}>
      <b
  style={{
    color: "#000",
    display: "block",
    marginBottom: "6px",
    lineHeight: "28px",
  }}
>
  {type === "Brokastis" && "🍳 "}
  {type === "Pusdienas" && "🍝 "}
  {type === "Vakariņas" && "🥩 "}
  {type === "Deserts" && "🍰 "}
  {type === "Ciemos" && "🎉 "}
  {type === "Cits" && "🛍️ "}
  {type}
</b>

{meals.map((meal) => (

  <div
    key={meal.name}
    style={{
      padding: "6px 8px",
      marginBottom: "3px",
      border: "2px solid #FBC02D",
      borderRadius: "8px",
      backgroundColor: "#FFF59D",
      color: "#222",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      width: "100%",
    }}
  >

    {/* Ēdiena nosaukums */}

    <div
      style={{
        width: "100%",
        fontSize: "11px",
        fontWeight: "bold",
        lineHeight: "1.3",
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {meal.name}
    </div>

    {/* Piedevas un salāti */}

    <div
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "4px 12px",
        marginTop: "3px",
        textAlign: "center",
      }}
    >

      {meal.side &&
        (Array.isArray(meal.side)
          ? meal.side.length > 0
          : Boolean(meal.side)) && (

          <div
            style={{
              fontSize: "9px",
              lineHeight: "1.2",
              textAlign: "center",
            }}
          >
            🍚 {Array.isArray(meal.side)
              ? meal.side.join(", ")
              : meal.side}
          </div>

        )}

      {meal.salad &&
        (Array.isArray(meal.salad)
          ? meal.salad.length > 0
          : Boolean(meal.salad)) && (

          <div
            style={{
              fontSize: "9px",
              lineHeight: "1.2",
              textAlign: "center",
            }}
          >
            🥗 {Array.isArray(meal.salad)
              ? meal.salad.join(", ")
              : meal.salad}
          </div>

        )}

    </div>

  </div>

))}
    </div>
))}

    </div>
))}
</div>
</div>
);
}

if (currentPage === "settings") {

  const visibleInvites = sentInvites.filter(
    invite => invite.status !== "declined"
  );

 return (
  <div
    style={{
      width: "100%",
      maxWidth: "100%",
      margin: "0 auto",
      padding: "12px",
      boxSizing: "border-box",
    }}
  >
      <TopNavigation />

<div style={{ height: "10px" }} />

     <div
  style={{
    border: "2px solid #000",
    borderRadius: "12px",
    padding: "12px",
  }}
>

  <p>
    <b>Lietotājs</b>
  </p>

  <p>
    {session.user.email}
  </p>

  <hr style={settingsDividerStyle} />

  <p>
    <b>Aktīvā datubāze</b>
  </p>

  <p>
    {databaseName}
  </p>

{visibleInvites.length > 0 && (
  <>
    <hr style={settingsDividerStyle} />

    <p>
      <b>Uzaicinātie</b>
    </p>

{visibleInvites.map((invite) => (
      <div
        key={invite.id}
        style={{
          padding: "6px 0",
        }}
      >
        <div>
          {invite.invited_email}
        </div>

        <div
          style={{
            fontSize: "13px",
            color: "#666",
          }}
        >
          {invite.status === "pending" &&
            "⏳ Gaida atbildi"}

          {invite.status === "accepted" &&
            "✅ Pieņemts"}
        </div>
      </div>
    ))}
  </>
)}

<button
  onClick={removeDatabase}
  style={{
    width: "100%",
    padding: "10px",
    marginTop: "12px",
    marginBottom: "8px",
    borderRadius: "12px",
    border: "2px solid #B71C1C",
    backgroundColor: "#EF5350",
    color: "#000",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
  }}
>
  📦 Noņemt datubāzi no konta
</button>

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "8px",
  }}
>

  <button
    onClick={async () => {
      const email = prompt(
        "Norādi lietotāja e-pastu"
      );

      if (!email) return;

      await shareDatabase(email);
    }}
    style={{
      width: "100%",
      padding: "10px 6px",
      borderRadius: "12px",
      border: "2px solid #000",
      backgroundColor: "#fff",
      cursor: "pointer",
      fontWeight: "bold",
      color: "#000",
      fontSize: "16px",
    }}
  >
    👥 Uzaicināt
  </button>

  <button
    onClick={signOut}
    style={{
      width: "100%",
      padding: "10px 6px",
      borderRadius: "12px",
      border: "2px solid #000",
      backgroundColor: "#fff",
      cursor: "pointer",
      fontWeight: "bold",
      color: "#000",
      fontSize: "16px",
    }}
  >
    🚪 Iziet
  </button>

</div>

</div>
    </div>
  );
}

if (currentPage === "addMeal") {
  return (
    <div
      style={{
        maxWidth: "380px",
        margin: "0 auto",
        padding: "12px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
   
   <TopNavigation />

<div style={{ height: "10px" }} />

      <div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginBottom: "10px",
  }}
>
  {addMealCards.map((card) => (
    <button
      key={card.value}
      onClick={() => {
        if (card.value === "addSide") {
  setShowSidesPopup(true);
  return;
}

if (card.value === "addSalad") {
  setShowSaladsPopup(true);
  return;
}

          if (card.value === "Cits") {
 setNewMealTypes(
  newMealTypes.includes("Cits")
   ? []
   : ["Cits"]
 );
} else if (newMealTypes.includes(card.value)) {
 setNewMealTypes(
  newMealTypes.filter(
   t => t !== card.value
  )
 );
} else {
 setNewMealTypes([
  ...newMealTypes.filter(t => t !== "Cits"),
  card.value
 ]);
}
          setNewMealSelectedTags([]);
          setHasSides(false);
          setHasSalads(false);
      }}
      style={{
        padding: "12px",
        borderRadius: "12px",
        fontWeight: "bold",
        fontSize: "16px",
        border:
          newMealTypes.includes(card.value)
            ? "3px solid #0D4715"
            : "3px solid black",
        backgroundColor:
          newMealTypes.includes(card.value)
            ? "#4CAF50"
            : "#f5f5f5",
        color:
          newMealTypes.includes(card.value)
            ? "#fff"
            : "black",
        cursor: "pointer",
      }}
    >
      {card.label}
    </button>
  ))}
</div>

{newMealTypes.length > 0 && <DoubleLine />}

{showSidesPopup && (
  <div
    onClick={() =>
      setShowSidesPopup(false)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor:
        "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
        backgroundColor: "#fff",
        width: "90%",
        maxWidth: "320px",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <h3
  style={{
    marginTop: 0,
    marginBottom: "6px",
    textAlign: "center",
    color: "#000",
  }}
>
  🍚 Piedevas
</h3>

<button
  onClick={addNewSide}
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "12px",
    border: "none",
    backgroundColor: "#4CAF50",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  ➕ Jaunas piedevas
</button>

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
  }}
>
  {allSides.map((side) => (
    <div
 key={side}
onTouchStart={() => {
  clearTimeout(longPressRef.current);

  longPressRef.current = setTimeout(() => {
    openSideEditor(side);
  }, 1200);
}}
 onTouchEnd={() => {
   clearTimeout(longPressRef.current);
 }}
 onTouchMove={() => {
   clearTimeout(longPressRef.current);
 }}
 onTouchCancel={() => {
   clearTimeout(longPressRef.current);
 }}
onContextMenu={(e) => {
  e.preventDefault();
  clearTimeout(longPressRef.current);
  openSideEditor(side);
}}
 style={{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "16px",
    backgroundColor: "#E0E0E0",
    fontWeight: "normal",
    fontSize: "13px",
    color: "#000",
    position: "relative",
    userSelect: "none",
WebkitUserSelect: "none",
WebkitTouchCallout: "none",
touchAction: "pan-y",
cursor: "pointer",
  }}
>
      <span
  style={{
    textAlign: "center",
    width: "100%",
  }}
>
  {side}
</span>
    </div>
  ))}
  </div>
  </div>
  </div>
)}

{selectedSideItem && (
  <div
    onClick={() =>
      setSelectedSideItem(null)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1100,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
  backgroundColor: "#fff",
  padding: "16px",
  borderRadius: "16px",
  width: "90%",
  maxWidth: "320px",
  maxHeight: "80vh",
  overflowY: "auto",
  boxSizing: "border-box",
}}
    >
      
<h3
  style={{
    color: "#000",
    textAlign: "center",
    marginTop: 0,
    marginBottom: "16px",
  }}
>
  {selectedSideItem}
</h3>

<h4
  style={{
    color: "#000",
    textAlign: "center",
    marginBottom: "8px",
  }}
>
  🛒 Produkti
</h4>

{(sideProducts[selectedSideItem] || []).map(
  (product, index) => (
    <div
      key={index}
      style={{
        display: "flex",
        gap: "6px",
        marginBottom: "6px",
      }}
    >
      <input
        value={product}
        onChange={(e) =>
          updateSideProduct(index, e.target.value)
        }
        placeholder="Produkts"
        style={{
          flex: 1,
          minWidth: 0,
          padding: "8px",
          borderRadius: "8px",
          border: "2px solid #000",
          backgroundColor: "#fff",
          color: "#000",
          fontSize: "16px",
        }}
      />

      <button
        type="button"
        onClick={() => removeSideProduct(index)}
        style={{
          width: "36px",
          flexShrink: 0,
          borderRadius: "8px",
          border: "2px solid #B71C1C",
          backgroundColor: "#EF5350",
          color: "#000",
        }}
      >
        ❌
      </button>
    </div>
  )
)}

<button
  type="button"
  onClick={addSideProduct}
  style={{
    width: "100%",
    padding: "8px",
    marginBottom: "8px",
    borderRadius: "8px",
    border: "2px solid #1B5E20",
    backgroundColor: "#A5D6A7",
    color: "#000",
    fontWeight: "bold",
  }}
>
  ➕ Pievienot produktu
</button>

<button
  type="button"
  onClick={saveSideProducts}
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "12px",
    border: "2px solid #1B5E20",
    backgroundColor: "#4CAF50",
    color: "#000",
    fontWeight: "bold",
  }}
>
  💾 Saglabāt produktus
</button>

<button
  onClick={() =>
    renameSide(selectedSideItem)
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "10px",
    borderRadius: "12px",
    border: "2px solid #F57F17",
    backgroundColor: "#FDD835",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  ✏️ Pārsaukt
</button>

<button
  onClick={() =>
    deleteSide(selectedSideItem)
  }
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "2px solid #B71C1C",
    backgroundColor: "#EF5350",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  🗑️ Dzēst
</button>

    </div>
  </div>
)}

{showSaladsPopup && (
  <div
    onClick={() =>
      setShowSaladsPopup(false)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor:
        "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
        backgroundColor: "#fff",
        width: "90%",
        maxWidth: "320px",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <h3
        style={{
          marginTop: 0,
          marginBottom: "6px",
          textAlign: "center",
          color: "#000",
        }}
      >
        🥗 Salāti
      </h3>

      <button
        onClick={addNewSalad}
        style={{
          width: "100%",
          padding: "12px",
          marginBottom: "12px",
          borderRadius: "12px",
          border: "none",
          backgroundColor: "#4CAF50",
          color: "#000",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        ➕ Jauni salāti
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "1fr 1fr",
          gap: "8px",
        }}
      >
        {allSalads.map((salad) => (
          <div
 key={salad}
 onTouchStart={() => {
  clearTimeout(longPressRef.current);

  longPressRef.current = setTimeout(() => {
    openSaladEditor(salad);
  }, 1200);
}}
 onTouchEnd={() => {
   clearTimeout(longPressRef.current);
 }}
 onTouchMove={() => {
   clearTimeout(longPressRef.current);
 }}
 onTouchCancel={() => {
   clearTimeout(longPressRef.current);
 }}
onContextMenu={(e) => {
  e.preventDefault();
  clearTimeout(longPressRef.current);
  openSaladEditor(salad);
}}
 style={{
              display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "16px",
    backgroundColor: "#E0E0E0",
    fontWeight: "normal",
    fontSize: "13px",
    color: "#000",
    position: "relative",
    userSelect: "none",
WebkitUserSelect: "none",
WebkitTouchCallout: "none",
touchAction: "pan-y",
cursor: "pointer",
            }}
          >
            <span
              style={{
                width: "100%",
                textAlign: "center",
              }}
            >
              {salad}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
)}

{selectedSaladItem && (
  <div
    onClick={() =>
      setSelectedSaladItem(null)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1100,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
  backgroundColor: "#fff",
  padding: "16px",
  borderRadius: "16px",
  width: "90%",
  maxWidth: "320px",
  maxHeight: "80vh",
  overflowY: "auto",
  boxSizing: "border-box",
}}
    >
<h3
  style={{
    color: "#000",
    textAlign: "center",
    marginTop: 0,
    marginBottom: "16px",
  }}
>
  {selectedSaladItem}
</h3>

<h4
  style={{
    color: "#000",
    textAlign: "center",
    marginBottom: "8px",
  }}
>
  🛒 Produkti
</h4>

{(saladProducts[selectedSaladItem] || []).map(
  (product, index) => (
    <div
      key={index}
      style={{
        display: "flex",
        gap: "6px",
        marginBottom: "6px",
      }}
    >
      <input
        value={product}
        onChange={(e) =>
          updateSaladProduct(index, e.target.value)
        }
        placeholder="Produkts"
        style={{
          flex: 1,
          minWidth: 0,
          padding: "8px",
          borderRadius: "8px",
          border: "2px solid #000",
          backgroundColor: "#fff",
          color: "#000",
          fontSize: "16px",
        }}
      />

      <button
        type="button"
        onClick={() => removeSaladProduct(index)}
        style={{
          width: "36px",
          flexShrink: 0,
          borderRadius: "8px",
          border: "2px solid #B71C1C",
          backgroundColor: "#EF5350",
          color: "#000",
        }}
      >
        ❌
      </button>
    </div>
  )
)}

<button
  type="button"
  onClick={addSaladProduct}
  style={{
    width: "100%",
    padding: "8px",
    marginBottom: "8px",
    borderRadius: "8px",
    border: "2px solid #1B5E20",
    backgroundColor: "#A5D6A7",
    color: "#000",
    fontWeight: "bold",
  }}
>
  ➕ Pievienot produktu
</button>

<button
  type="button"
  onClick={saveSaladProducts}
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "12px",
    border: "2px solid #1B5E20",
    backgroundColor: "#4CAF50",
    color: "#000",
    fontWeight: "bold",
  }}
>
  💾 Saglabāt produktus
</button>

<button
  onClick={() =>
    renameSalad(selectedSaladItem)
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "10px",
    borderRadius: "12px",
    border: "2px solid #F57F17",
    backgroundColor: "#FDD835",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  ✏️ Pārsaukt
</button>

<button
  onClick={() =>
    deleteSalad(selectedSaladItem)
  }
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "2px solid #B71C1C",
    backgroundColor: "#EF5350",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  🗑️ Dzēst
</button>
    </div>
  </div>
)}

{showSaveWarning && (
  <div
    onClick={() =>
      setShowSaveWarning(false)
    }
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1200,
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
        backgroundColor: "#fff",
        width: "90%",
        maxWidth: "320px",
        padding: "16px",
        borderRadius: "16px",
      }}
    >
      <h3
        style={{
          color: "#000",
          textAlign: "center",
          marginTop: 0,
          marginBottom: "8px",
        }}
      >
        ⚠️ Uzmanību
      </h3>

      <div
  style={{
    color: "#000",
    textAlign: "center",
    marginBottom: "12px",
  }}
>
  {hasNonDessertType &&
!newMealTypes.includes("Cits") &&
newMealSelectedTags.length === 0 && (
    <div>
      🏷️ Nav izvēlēts neviens filtrs
    </div>
)}

  {!newMealImage && (
    <div>🖼️ Nav pievienota bilde</div>
  )}
</div>

{hasNonDessertType &&
!newMealTypes.includes("Cits") &&
newMealSelectedTags.length === 0 && (
      <button
  onClick={() =>
    setShowSaveWarning(false)
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "8px",
    borderRadius: "12px",
    border: "2px solid #1B5E20",
    backgroundColor: "#4CAF50",
    color: "#000",
    fontWeight: "bold",
  }}
>
  🏷️ Pievienot filtru
</button>
)}

{!newMealImage && (
<button
  onClick={() => {
    galleryInputRef.current?.click();
  }}
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "8px",
    borderRadius: "12px",
    border: "2px solid #1976D2",
    backgroundColor: "#64B5F6",
    color: "#000",
    fontWeight: "bold",
  }}
>
  🖼️ Pievienot bildi
</button>
)}

<button
  onClick={forceSaveMeal}
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "2px solid #F57F17",
    backgroundColor: "#FDD835",
    color: "#000",
    fontWeight: "bold",
  }}
>
  ✅ Tomēr pievienot
</button>
    </div>
  </div>
)}

{newMealTypes.length > 0 && (
<textarea
 placeholder={
  newMealTypes.includes("Cits")
    ? "Prece"
    : "Ēdiena nosaukums"
 }
 value={newMealName}
onChange={(e) =>
 setNewMealName(
   capitalizeFirst(e.target.value)
 )
}
  rows={1}
  style={{
    width: "90%",
    fontSize: "16px",
    padding: "8px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    margin: "0 auto",
    display: "block",
    boxSizing: "border-box",
    resize: "none",
    overflow: "hidden",
  }}
  onInput={(e) => {
    e.target.style.height = "auto";
    e.target.style.height =
      e.target.scrollHeight + "px";
  }}
/>
)}

{newMealTypes.some(
  (type) => filterGroups[type]?.length > 0
) && <DoubleLine />}

{newMealTypes.
filter(
  (mealType) => 
    filterGroups[mealType]?.length > 0
)
.map(
  (mealType, mealTypeIndex) => (

    <div key={mealType}>

      {mealTypeIndex > 0 && <DoubleLine />}

      <h3
        style={{
          textAlign: "center",
          marginTop: 0,
          marginBottom: "8px",
          color: "#fff",
        }}
      >
        {mealType}
      </h3>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >

        {filterGroups[mealType]?.map(
          (group, index) => (

            <div
              key={index}
              style={{
                display: "grid",
                gridTemplateColumns:
                  group.length === 2
                    ? "1fr 1fr"
                    : group.length === 3
                    ? "1fr 1fr 1fr"
                    : group.length === 4
                    ? "1fr 1fr 1fr 1fr"
                    : "1fr",
                gap: "8px",
                width: "100%",
              }}
            >

              {group.map((tag) => (

                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    toggleNewMealTag(tag)
                  }
                  style={{
                    padding: "10px",
                    borderRadius: "12px",
                    fontSize: "15px",
                    border:
                      newMealSelectedTags.includes(tag)
                        ? "2px solid #0D4715"
                        : "2px solid black",
                    backgroundColor:
                      newMealSelectedTags.includes(tag)
                        ? "#4CAF50"
                        : "#f5f5f5",
                    color:
                      newMealSelectedTags.includes(tag)
                        ? "#fff"
                        : "black",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {tag}
                </button>

              ))}

            </div>

          )
        )}

      </div>

    </div>

  )
)}

{newMealTypes.length > 0 && <DoubleLine />}

<div
  style={{
    gridTemplateColumns: "1fr 1fr",
  }}
>

{(
  hasLunchDinner
) && (
<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginTop: 0,
  }}
>

  <button
    type="button"
    onClick={() =>
      setHasSides(!hasSides)
    }
    style={{
      padding: "12px",
      borderRadius: "12px",
      border: hasSides
        ? "2px solid #1B5E20"
        : "2px solid #000",
      backgroundColor: hasSides
        ? "#4CAF50"
        : "#f5f5f5",
      color: hasSides
        ? "#fff"
        : "#000",
      fontWeight: "bold",
      fontSize: "15px",
    }}
  >
    🍚 Ir piedevas
  </button>

  <button
    type="button"
    onClick={() =>
      setHasSalads(!hasSalads)
    }
    style={{
      padding: "12px",
      borderRadius: "12px",
      border: hasSalads
        ? "2px solid #1B5E20"
        : "2px solid #000",
      backgroundColor: hasSalads
        ? "#4CAF50"
        : "#f5f5f5",
      color: hasSalads
        ? "#fff"
        : "#000",
      fontWeight: "bold",
      fontSize: "15px",
    }}
  >
    🥗 Ir salāti
  </button>

</div>
)}

{hasLunchDinner && <DoubleLine />}

{primaryMealType && !newMealTypes.includes("Cits") && (
 <>
 <h3
 style={{
 textAlign: "center",
 color: "#fff",
 marginTop: "8px",
 marginBottom: "8px",
 }}
 >
 Produkti
 </h3>

  {newMealProducts.map(
   (product, index) => (
    <div
     key={index}
     style={{
      display: "flex",
      gap: "6px",
      marginBottom: "6px",
     }}
    >
     <input
      value={product}
      onChange={(e) =>
       updateTemplateProduct(
        index,
        e.target.value
       )
      }
      placeholder="Produkts"
      style={{
 flex: 1,
 minWidth: 0,
 padding: "8px",
 borderRadius: "8px",
 border: "2px solid #fff",
 backgroundColor: "#fff",
 color: "#000",
 fontSize: "16px",
 }}
/>

     <button
      onClick={() =>
       removeTemplateProduct(
        index
       )
      }
      style={{
       width: "40px",
       borderRadius: "8px",
       border:
        "2px solid #B71C1C",
       backgroundColor:
        "#EF5350",
       color: "#000",
      }}
     >
      ❌
     </button>
    </div>
   )
  )}

  <button
   onClick={addTemplateProduct}
   style={{
    width: "100%",
    padding: "8px",
    borderRadius: "8px",
    border: "2px solid #1B5E20",
    backgroundColor: "#A5D6A7",
    color: "#000",
    fontWeight: "bold",
   }}
  >
 ➕ Pievienot produktu
 </button>
 <DoubleLine />
 </>
)}
{primaryMealType && (
 <div
 style={{
 display: "flex",
 justifyContent: "center",
 marginTop: 0,
 }}
  >

    <button
      type="button"
      onClick={() =>
        galleryInputRef.current.click()
      }
      style={{
        padding: "8px 12px",
        borderRadius: "12px",
        fontWeight: "bold",
        fontSize: "15px",
        border: "1px solid #ddd",
        backgroundColor: "#f5f5f5",
        color: "black",
        cursor: "pointer",
      }}
    >
      🖼️ Pievienot bildi
    </button>
  </div>
)}

</div>

<input
  ref={galleryInputRef}
  type="file"
  accept="image/*"
  style={{ display: "none" }}
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewMealImage(file);
      setShowSaveWarning(false);
    }
  }}
/>

{newMealImage && (
  <img
    src={URL.createObjectURL(newMealImage)}
    alt="Priekšskatījums"
    style={{
      width: "40%",
      maxWidth: "140px",
      display: "block",
      margin: "12px auto 0 auto",
      borderRadius: "12px",
      marginTop: "12px",
    }}
  />
)}

{primaryMealType &&
 newMealName.trim() && (
  <button
    onClick={
      editingMeal
      ? updateMeal
      : saveMeal
    }
    style={{
      width: "100%",
      padding: "14px",
      marginTop: "16px",
      borderRadius: "16px",
      backgroundColor: "#4CAF50",
      color: "#000",
      border: "2px solid #1B5E20",
      fontWeight: "bold",
      fontSize: "18px",
      cursor: "pointer",
    }}
  >
    {editingMeal
  ? "💾 Saglabāt"
  : "✅ Pievienot"}
  </button>
)}

    </div>
  );
}

function isInMealPlan(meal, type) {
  return (mealPlan[type] || []).some(
    m => m.id === meal.id
  );
}

  return (
    <div
      style={{
        maxWidth: "100%",
        width: "100%",
        boxSizing: "border-box",
        margin: "0 auto",
        padding: "12px",
        fontFamily: "Arial",
      }}
    >

<TopNavigation />

<div style={{ height: "10px" }} />

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginBottom: "10px",
  }}
>
  
  {mealTypes.map((type) => (
      <button
        key={type.value}
onClick={() => {
  if (mealType === type.value) {
    setMealType("");
  } else {
    setMealType(type.value);
  }

  setSelectedTags([]);
  setSearchText("");
}}
        style={{
  padding: "12px",
  borderRadius: "12px",
  fontWeight: "bold",
  fontSize: "16px",
  border:
    mealType === type.value
      ? "3px solid #0D4715"
      : "3px solid black",
  backgroundColor:
    mealType === type.value
      ? "#4CAF50"
      : "#f5f5f5",
  color:
    mealType === type.value
      ? "#fff"
      : "black",
  cursor: "pointer",
}}
      >
        {type.label}
      </button>
    )
  )}
</div>

{mealType && <DoubleLine />}

{mealType && (

  <input
    type="text"
    placeholder={
 mealSearchTexts[mealType]?.placeholder ||
 "🔍 Meklēt ēdienu..."
}
    value={searchText}
    onChange={(e) =>
      setSearchText(e.target.value)
    }
    style={{
      width: "100%",
      padding: "12px",
      marginBottom: 0,
      borderRadius: "12px",
      border: "2px solid #000",
      boxSizing: "border-box",
      fontSize: "16px",
      color: "#000",
      backgroundColor: "#fff",
    }}
  />

)}

{mealType && <DoubleLine />}

{mealType &&
filterGroups[mealType]?.length > 0 && (
  <>
<div
style={{
  backgroundColor: "transparent",
  padding: "0",
  borderRadius: "16px",
  marginBottom: 0,
  border: "none",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "6px",
  }}
>
{filterGroups[mealType]?.map(
  (group, index) => (
    <div
      key={index}
      style={{
        display: "grid",
        gridTemplateColumns:
  group.length === 2
    ? "1fr 1fr"
    : group.length === 3
    ? "1fr 1fr 1fr"
    : group.length === 4
    ? "1fr 1fr 1fr 1fr"
    : "1fr",
        gap: "8px",
        width: "100%",
        marginBottom: 0,
      }}
    >
      {group.map((tag) => (
        <button
          key={tag}
          onClick={() =>
            toggleTag(tag)
          }
          style={{
            padding: "10px",
            borderRadius: "12px",
            fontSize: "15px",
            border: selectedTags.includes(tag)
  ? "3px solid #0D4715"
  : "3px solid black",
            fontWeight: "bold",
            backgroundColor:
              selectedTags.includes(tag)
                ? "#4CAF50"
                : "#f5f5f5",
            color:
              selectedTags.includes(tag)
                ? "#fff"
                : "black",
          }}
        >
          {tag}
        </button>
      ))}
    </div>
  )
)}
</div>

<DoubleLine />

</>
  )}

      {mealType && (
        <>
      {filteredMeals.length === 0 ? (
 <p>
  {mealSearchTexts[mealType]?.empty ||
 "Nav atrastu ēdienu"}
 </p>
) : (
<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  }}
>
  {filteredMeals.map((meal) => (
    <div
      key={meal.name}

onTouchStart={() => {
  longPressRef.current =
    setTimeout(() => {
      startEditMeal(meal);
    }, 1200);
}}

onTouchEnd={() => {
  clearTimeout(longPressRef.current);
}}

onTouchMove={() => {
  clearTimeout(longPressRef.current);
}}

onTouchCancel={() => {
  clearTimeout(longPressRef.current);
}}

onClick={() => {
  if (isInMealPlan(meal, mealType)) {
    removeFromMealPlan(
      mealType,
      meal.name
    );
  } else if (
    meal.hasSides ||
    meal.hasSalads
  ) {
    setSelectedMeal(meal);
  } else {
    addToMealPlan({
      ...meal,
      selectedMealType: mealType
    });
  }
}}
      style={{
        position: "relative",
        padding: "6px",
        marginTop: "6px",
        border: isInMealPlan(meal, mealType)
        ? "2px solid #FBC02D"
        : "2px solid #000",
        borderRadius: "10px",
        cursor: "pointer",
        backgroundColor: isInMealPlan(meal, mealType)
        ? "#FFF59D"
        : "#fafafa",
        color: "#222",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
      }}
    >

      {meal.image && (
        <img
        src={meal.image}
        alt={meal.name}
        draggable={false}
        style={{
          width: "100%",
          height: "160px",
          objectFit: "cover",
          borderRadius: "8px",
          marginBottom: 0,
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          pointerEvents: "none",
        }}
        />
      )}
<strong
  style={{
    display: "block",
    fontSize: "13px",
    lineHeight: "1",
    userSelect: "none",
    WebkitUserSelect: "none",
  }}
>
  {meal.name}
</strong>
      </div>
  ))}
</div>
      )}
      </>
      )}

{selectedMeal && (
  <div
    onClick={() => {
 setSelectedMeal(null);
 setSelectedSide([]);
 setSelectedSalad([]);
}}
  style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "center",
      padding: "20px",
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        backgroundColor: "#fff",
        padding: "12px",
        borderRadius: "16px",
        width: "90%",
        maxWidth: "320px",
        maxHeight: "85vh",
        overflowY: "auto",
        margin: "0 auto",
      }}
    >
      <h3
  style={{
    
    color: "#000",
    textAlign: "center",
    marginTop: "-8px",
    marginBottom: "6px",
  }}
>
  {selectedMeal.name}
</h3>

{selectedMeal.image && (
  <img
    src={selectedMeal.image}
    alt={selectedMeal.name}
    style={{
      width: "60%",
      height: "180px",
      objectFit: "cover",
      borderRadius: "12px",
      marginBottom: selectedMeal.hasSides ? "-8px" : "8px",
      display: "block",
      marginLeft: "auto",
      marginRight: "auto",
    }}
  />
)}

{selectedMeal.hasSides && (
  <>
    <h4
  style={{
    
    color: "#000",
    marginBottom: "8px",
    clear: "both",
  }}
>
  🍚 Piedevas
</h4>

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
  }}
>
  {allSides.map((side) => (
    <div
      key={side}
      onClick={() => {
 setSelectedSide(current =>
   current.includes(side)
     ? current.filter(item => item !== side)
     : [...current, side]
 );
}}
style={{
  padding: "4px 6px",
  borderRadius: "10px",
  border: selectedSide.includes(side)
    ? "2px solid #2E7D32"
    : "2px solid #ddd",
  backgroundColor:
 selectedSide.includes(side)
      ? "#A5D6A7"
      : "#fafafa",
  cursor: "pointer",
  textAlign: "center",
  width: "100%",
  boxSizing: "border-box",
  fontSize: "14px",
  fontWeight: "600",
  color: "#000",
}}
    >
      {side}
    </div>
  ))}
</div>
  </>
)}

{selectedMeal.hasSalads && (
  <>
    <h4
  style={{
    color: "#000",
    marginTop: "8px",
    marginBottom: "8px",
  }}
>
  🥗 Salāti
</h4>

<div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  }}
>
  {allSalads.map((salad) => (
    <div
      key={salad}
      onClick={() => {
 setSelectedSalad(current =>
   current.includes(salad)
     ? current.filter(item => item !== salad)
     : [...current, salad]
 );
}}
      style={{
  padding: "4px 6px",
  borderRadius: "10px",
  border: selectedSalad.includes(salad)
    ? "2px solid #2E7D32"
    : "2px solid #ddd",
  backgroundColor:
 selectedSalad.includes(salad)
      ? "#A5D6A7"
      : "#fafafa",
  cursor: "pointer",
  textAlign: "center",
  width: "100%",
  boxSizing: "border-box",
  fontSize: "14px",
  fontWeight: "600",
  color: "#000",
}}
    >
      {salad}
    </div>
  ))}
</div>
  </>
)}

      <button
onClick={() => {
 addToMealPlan({
   ...selectedMeal,
   selectedMealType: mealType,
   side: selectedSide,
   salad: selectedSalad,
 });

 setSelectedMeal(null);
 setSelectedSide([]);
 setSelectedSalad([]);
}}
style={{
    width: "100%",
    marginTop: "16px",
    padding: "14px",
    border: "none",
    borderRadius: "12px",
    backgroundColor: "#4CAF50",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
  }}
      >
        Ēdīsim šo
      </button>
    </div>
  </div>
)}

{showEditPopup && (
  <div
onClick={() => {
  setShowEditPopup(false);
  resetMealForm();
}}
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor:
        "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1500,
      padding: "12px",
    }}
  >
    <div
      onClick={(e) =>
        e.stopPropagation()
      }
      style={{
        backgroundColor: "#fff",
        width: "100%",
        maxWidth: "360px",
        maxHeight: "75vh",
        overflowY: "auto",
        borderRadius: "16px",
        padding: "12px",
        fontSize: "0.9rem",
      }}
    >

      <h2
        style={{
          textAlign: "center",
          marginTop: 0,
          color: "#000",
          marginBottom: "12px",
        }}
      >
        🛠️ Rediģēt
      </h2>

<textarea
  ref={editTextareaRef}
  value={newMealName}
  onChange={(e) =>
 setNewMealName(
   capitalizeFirst(e.target.value)
 )
}
  rows={1}
  style={{
    width: "100%",
    padding: "10px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    boxSizing: "border-box",
    resize: "none",
    backgroundColor: "#fff",
    color: "#000",
    fontSize: "16px",
    overflow: "hidden",
  }}
  onInput={(e) => {
    e.target.style.height = "auto";
    e.target.style.height =
      e.target.scrollHeight + "px";
  }}
/>

<DoubleLine color="#000" />

<div
  style={{
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "8px",
    marginTop: "12px",
  }}
>

 {mealTypes.map((type) => (
  <button
    key={type.value}
onClick={() => {

  if (
    newMealTypes.includes(type.value)
  ) {

    setNewMealTypes(
      newMealTypes.filter(
        t => t !== type.value
      )
    );

  } else {

    setNewMealTypes([
      ...newMealTypes,
      type.value
    ]);

  }

}}
    style={{
      padding: "12px",
      borderRadius: "12px",
      border:
        newMealTypes.includes(type.value)
          ? "3px solid #0D4715"
          : "3px solid black",

      backgroundColor:
        newMealTypes.includes(type.value)
          ? "#4CAF50"
          : "#f5f5f5",

      color:
        newMealTypes.includes(type.value)
          ? "#fff"
          : "black",
      fontWeight: "bold",
      fontSize: "15px",
    }}
  >
    {type.label}
  </button>
))}
</div>

{newMealTypes.some(
  type => filterGroups[type]?.length > 0
) && <DoubleLine color="#000" />}

{newMealTypes
.filter(
  (mealType) =>
    filterGroups[mealType]?.length > 0
)
.map(
  (mealType, mealTypeIndex) => (

    <div key={mealType}>

      {mealTypeIndex > 0 && (
        <DoubleLine color="#000" />)}

      <h3
        style={{
          textAlign: "center",
          marginTop: 0,
          marginBottom: "8px",
          color: "#000",
        }}
      >
        {mealType}
      </h3>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >

        {filterGroups[mealType]?.map(
          (group, index) => (

            <div
              key={index}
              style={{
                display: "grid",
               gridTemplateColumns:
  group.length === 4
    ? "1fr 1fr 1fr 1fr"
    : group.length === 3
    ? "1fr 1fr 1fr"
    : group.length === 2
    ? "1fr 1fr"
    : "1fr",
                gap: "6px",
                width: "100%",
              }}
            >

              {group.map((tag) => (

                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    toggleNewMealTag(tag)
                  }
                  style={{
                    padding: "8px 4px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    border:
                      newMealSelectedTags.includes(tag)
                        ? "2px solid #0D4715"
                        : "2px solid black",
                    backgroundColor:
                      newMealSelectedTags.includes(tag)
                        ? "#4CAF50"
                        : "#f5f5f5",
                    color:
                      newMealSelectedTags.includes(tag)
                        ? "#fff"
                        : "black",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {tag}
                </button>

              ))}

            </div>

          )
        )}

      </div>

    </div>

  )
)}

{(
  hasLunchDinner
) && (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "8px",
      marginTop: "4px",
    }}
  >

  <button
    type="button"
    onClick={() =>
      setHasSides(!hasSides)
    }
    style={{
      padding: "8px 4px",
      borderRadius: "10px",
      border: hasSides
        ? "2px solid #1B5E20"
        : "2px solid #000",
      backgroundColor: hasSides
        ? "#4CAF50"
        : "#f5f5f5",
      color: hasSides
        ? "#fff"
        : "#000",
      fontWeight: "bold",
      fontSize: "13px",
    }}
  >
    🍚 Ir piedevas
  </button>

  <button
    type="button"
    onClick={() =>
      setHasSalads(!hasSalads)
    }
    style={{
      padding: "8px 4px",
      borderRadius: "10px",
      border: hasSalads
        ? "2px solid #1B5E20"
        : "2px solid #000",
      backgroundColor: hasSalads
        ? "#4CAF50"
        : "#f5f5f5",
      color: hasSalads
        ? "#fff"
        : "#000",
      fontWeight: "bold",
      fontSize: "13px",
    }}
  >
    🥗 Ir salāti
  </button>
  </div>
)}

<DoubleLine color="#000" />
<h3
 style={{
 textAlign: "center",
 color: "#000",
 marginTop: "4px",
 marginBottom: "8px",
 }}
 >
 Produkti
</h3>


{newMealProducts.map(
 (product, index) => (
  <div
   key={index}
   style={{
    display: "flex",
    gap: "6px",
    marginBottom: "6px",
   }}
  >
<input
 value={product}
 onChange={(e) =>
 updateTemplateProduct(
 index,
 e.target.value
 )
 }
 placeholder="Produkts"
 style={{
 flex: 1,
 minWidth: 0,
 padding: "8px",
 borderRadius: "8px",
 border: "2px solid #000",
 backgroundColor: "#fff",
 color: "#000",
 fontSize: "16px",
 }}
/>

   <button
    onClick={() =>
     removeTemplateProduct(index)
    }
    style={{
     width: "40px",
     borderRadius: "8px",
     border: "2px solid #B71C1C",
     backgroundColor: "#EF5350",
     color: "#000",
    }}
   >
    ❌
   </button>
  </div>
 )
)}

<button
 onClick={addTemplateProduct}
 style={{
  width: "100%",
  padding: "8px",
  borderRadius: "8px",
  border: "2px solid #1B5E20",
  backgroundColor: "#A5D6A7",
  color: "#000",
  fontWeight: "bold",
 }}
>
 ➕ Pievienot produktu
</button>

{newMealTypes.length === 0 ? (

 <div
 style={{
   textAlign: "center",
   marginTop: "12px",
   fontWeight: "bold",
   color: "#000"
 }}
 >
 Nav aktivizēta neviena ēdienreize
 </div>

) : (

<>
<DoubleLine color="#000" />

<div
  style={{
    display: "flex",
    justifyContent: "center",
    marginTop: "12px",
  }}
>
  <button
    type="button"
    onClick={() =>
      galleryInputRef.current.click()
    }
    style={{
      padding: "8px 12px",
      borderRadius: "12px",
      fontWeight: "bold",
      fontSize: "15px",
      border: "2px solid #000",
      backgroundColor: "#f5f5f5",
      color: "black",
      cursor: "pointer",
    }}
  >
    {editingMeal?.image || newMealImage
 ? "🖼️ Mainīt bildi"
 : "🖼️ Pievienot bildi"}
  </button>
</div>
</>
    )}

<input
  ref={galleryInputRef}
  type="file"
  accept="image/*"
  style={{ display: "none" }}
  onChange={(e) => {
    const file = e.target.files?.[0];

    if (file) {
      setNewMealImage(file);
    }
  }}
/>

{editingMeal?.image && !newMealImage && (
  <img
    src={editingMeal.image}
    alt=""
    style={{
      width: "40%",
      maxWidth: "140px",
      display: "block",
      margin: "8px auto",
      borderRadius: "12px",
    }}
  />
)}
{newMealImage && (
  <img
    src={URL.createObjectURL(
      newMealImage
    )}
    alt=""
    style={{
      width: "40%",
      maxWidth: "140px",
      display: "block",
      margin: "12px auto",
      borderRadius: "12px",
    }}
  />
)}

{newMealTypes.length > 0 && (

<button
 onClick={updateMeal}
  style={{
    width: "100%",
    marginTop: "8px",
    padding: "10px",
    borderRadius: "16px",
    border: "2px solid #1B5E20",
    backgroundColor:
      "#4CAF50",
    color: "#000",
    fontWeight: "bold",
    fontSize: "15px",
    cursor: "pointer",
  }}
>
  💾 Saglabāt
</button>
)}

{newMealTypes.length > 0 && (
<button

 onClick={deleteMeal}

 style={{
 width: "100%",
 marginTop: "8px",
 padding: "10px",
 borderRadius: "16px",
 border: "2px solid #B71C1C",
 backgroundColor: "#EF5350",
 color: "#000",
 fontWeight: "bold",
fontSize: "15px",
 cursor: "pointer",
 }}
>

 🗑️ Dzēst

</button>
)}
    </div>
  </div>
)}

{Object.values(mealPlan).some(
  (meals) => meals.length > 0
) && <DoubleLine />}

{Object.values(mealPlan).some(
  (meals) => meals.length > 0
) && (
  
<div
  style={{
    backgroundColor: "#F5F5F5",
    padding: "12px",
    borderRadius: "16px",
    border: "1px solid #E0E0E0",
    marginTop: "8px",
  }}
>

<div
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "12px",
  }}
>
  <h3
    style={{
      margin: 0,
      color: "#000",
      fontSize: "20px",
      fontWeight: "bold",
    }}
  >
    Ēdienkarte
  </h3>

  <button
    onClick={saveMealPlan}
    style={{
      padding: "6px 10px",
      borderRadius: "10px",
      border: "2px solid #1B5E20",
      backgroundColor: "#4CAF50",
      color: "#000",
      fontWeight: "bold",
      fontSize: "13px",
      cursor: "pointer",
      whiteSpace: "nowrap",
      flexShrink: 0,
    }}
  >
    💾 Saglabāt
  </button>
</div>

  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    }}
  >

    {Object.entries(mealPlan)
      .filter(([, meals]) => meals.length > 0)
      .map(([mealType, meals]) => (
        <div key={mealType}>
<h4
  style={{
    textAlign: "center",
    marginTop: 0,
    marginBottom: "8px",
    color: "#000",
  }}
>
  {mealType === "Brokastis" && "🍳 "}
{mealType === "Pusdienas" && "🍝 "}
{mealType === "Vakariņas" && "🥩 "}
{mealType === "Deserts" && "🍰 "}
{mealType === "Ciemos" && "🎉 "}
{mealType === "Cits" && "🛍️ "}
{mealType}
</h4>

          {meals.map((meal) => (
            <div
              key={meal.name}
              onClick={() =>
                removeFromMealPlan(
                  mealType,
                  meal.name
                )
              }
              style={{
                padding: "4px",
                marginBottom: "4px",
                border: "2px solid #FBC02D",
                borderRadius: "8px",
                backgroundColor: "#FFF59D",
                color: "#222",
                cursor: "pointer",
              }}
            >
             <div
  style={{
    fontSize: "12px",
    fontWeight: "bold",
    lineHeight: "1.2",
  }}
>
  {meal.name}
</div>

<div
  style={{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "4px 12px",
    marginTop: "3px",
    textAlign: "center",
  }}
>
  {meal.side &&
    (Array.isArray(meal.side)
      ? meal.side.length > 0
      : Boolean(meal.side)) && (
      <div style={{ fontSize: "10px" }}>
        🍚 {Array.isArray(meal.side)
          ? meal.side.join(", ")
          : meal.side}
      </div>
    )}

  {meal.salad &&
    (Array.isArray(meal.salad)
      ? meal.salad.length > 0
      : Boolean(meal.salad)) && (
      <div style={{ fontSize: "10px" }}>
        🥗 {Array.isArray(meal.salad)
          ? meal.salad.join(", ")
          : meal.salad}
      </div>
    )}
</div>
            </div>
          ))}
        </div>
      ))}

    
    {/* viss pārējais ēdienkartes saturs */}
  </div>
</div>
)}

{Object.values(mealPlan).some(
  (meals) => meals.length > 0
) && <DoubleLine />}

{Object.values(mealPlan).some(
  (meals) => meals.length > 0
) && (

<div
  style={{
    backgroundColor: "#F5F5F5",
    padding: "12px",
    borderRadius: "16px",
    border: "1px solid #E0E0E0",
    marginTop: 0,
  }}
>
  <h3
    style={{
      textAlign: "center",
      marginTop: 0,
      color: "#000",
      marginBottom: "4px",
    }}
  >
    🛒 Iepirkumu saraksts
  </h3>

{Object.entries(mealPlan)
 .filter(([, meals]) => meals.length > 0)
 .map(([mealType, meals]) => (
  <div key={mealType}>
   <h4
    style={{
     textAlign: "center",
     color: "#000",
     marginTop: "12px",
     marginBottom: "8px",
    }}
   >
    {mealType === "Brokastis" && "🍳 "}
{mealType === "Pusdienas" && "🍝 "}
{mealType === "Vakariņas" && "🥩 "}
{mealType === "Deserts" && "🍰 "}
{mealType === "Ciemos" && "🎉 "}
{mealType === "Cits" && "🛍️ "}
{mealType}
   </h4>

   {meals.map((meal) => (
    <div
     key={`${mealType}-${meal.name}`}
     style={{
      padding: "6px",
      marginBottom: "8px",
      border: "2px solid #FBC02D",
      borderRadius: "8px",
      backgroundColor: "#FFF59D",
     }}
    >
     <div
      style={{
       fontWeight: "bold",
       fontSize: "12px",
       color: "#222",
       marginBottom: "2px",
      }}
     >
      {meal.name}
     </div>
{(
 mealProducts[meal.id]
 ??
 (
 meal.products?.length
 ? meal.products
 : [""]
 )
).map(
 (product, index) => (
  <div
   key={index}
   style={{
    display: "flex",
    gap: "6px",
    marginBottom: "6px",
   }}
  >
   <div
 style={{
   flex: 1,
   minWidth: 0,
   height: "34px",
   overflow: "hidden",
   borderRadius: "8px",
 }}
>
 <input
   value={product}
   onChange={(e) =>
     updateMealProduct(
       meal,
       index,
       e.target.value
     )
   }
   placeholder="Produkts"
   autoCapitalize="sentences"
   style={{
     width: "111.11%",
     height: "37.78px",
     padding: "6px 8px",
     boxSizing: "border-box",
     borderRadius: "8px",
     border: "2px solid #000",
     backgroundColor: "#fff",
     color: "#000",
     fontSize: "16px",
     transform: "scale(0.9)",
     transformOrigin: "top left",
   }}
 />
</div>

<button
  onClick={() =>
    toggleShoppingFlag(meal, product, index)
  }
  disabled={!product.trim()}
  style={{
    width: "36px",
    flexShrink: 0,
    borderRadius: "8px",
    border: "2px solid #F57F17",
    backgroundColor: shoppingItems.some(
  item =>
    normalizeProductName(item.product_name) ===
    normalizeProductName(product)
)
  ? "#FFB74D"
  : "#fff",
    color: "#000",
    fontWeight: "bold",
    cursor: "pointer",
    opacity: product.trim() ? 1 : 0.4,
  }}
>
  🚩
</button>

   <button
 onClick={() =>
 removeMealProduct(
 meal,
 index
 )
 }
    style={{
     width: "36px",
     borderRadius: "8px",
     border: "2px solid #B71C1C",
     backgroundColor: "#EF5350",
     color: "#000",
     fontWeight: "bold",
    }}
   >
    ❌
   </button>
  </div>
 )
)}
<button
  onClick={() => addMealProduct(meal)}
  style={{
    width: "100%",
    height: "34px",
    padding: "0 8px",
    boxSizing: "border-box",
    borderRadius: "8px",
    border: "2px solid #1B5E20",
    backgroundColor: "#A5D6A7",
    color: "#000",
    fontWeight: "bold",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }}
>
  ➕ Pievienot produktu
</button>

{/* Piedevas */}

{(
  Array.isArray(meal.side)
    ? meal.side
    : meal.side
    ? [meal.side]
    : []
).map(side => (

  <div
    key={`side-${side}`}
    style={{
      marginTop: "8px",
    }}
  >

    <div
      style={{
        fontSize: "12px",
        fontWeight: "bold",
        color: "#000",
        marginBottom: "6px",
      }}
    >
      🍚 {side}
    </div>

    {(sideProducts[side] || [])
      .filter(product => {

        if (!product.trim()) return false;

        const key = [
          meal.id,
          "side",
          side,
          normalizeProductName(product),
        ].join("|");

        return !hiddenAccessoryProducts[key];

      })
      .map((product, index) => (

        <div
          key={`${side}-${index}`}
          style={{
            display: "flex",
            gap: "6px",
            marginBottom: "6px",
          }}
        >

          <div
            style={{
              flex: 1,
              minWidth: 0,
              height: "34px",
              padding: "6px 8px",
              boxSizing: "border-box",
              border: "2px solid #000",
              borderRadius: "8px",
              backgroundColor: "#fff",
              color: "#000",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              overflowWrap: "anywhere",
              overflow: "hidden",
            }}
          >
            {product}
          </div>

          <button
            type="button"
            onClick={() =>
              toggleShoppingFlag(
                meal,
                product,
                index
              )
            }
            style={{
              width: "36px",
              height: "34px",
              flexShrink: 0,
              borderRadius: "8px",
              border: "2px solid #F57F17",
              backgroundColor: shoppingItems.some(
                item =>
                  normalizeProductName(item.product_name) ===
                  normalizeProductName(product)
              )
                ? "#FFB74D"
                : "#fff",
              color: "#000",
              cursor: "pointer",
            }}
          >
            🚩
          </button>

          <button
            type="button"
            onClick={() =>
              removeAccessoryProduct(
                meal,
                "side",
                side,
                product
              )
            }
            style={{
              width: "36px",
              height: "34px",
              flexShrink: 0,
              borderRadius: "8px",
              border: "2px solid #B71C1C",
              backgroundColor: "#EF5350",
              color: "#000",
              cursor: "pointer",
            }}
          >
            ❌
          </button>

        </div>

      ))}

  </div>

))}


{/* Salāti */}

{(
  Array.isArray(meal.salad)
    ? meal.salad
    : meal.salad
    ? [meal.salad]
    : []
).map(salad => (

  <div
    key={`salad-${salad}`}
    style={{
      marginTop: "8px",
    }}
  >

    <div
      style={{
        fontSize: "12px",
        fontWeight: "bold",
        color: "#000",
        marginBottom: "6px",
      }}
    >
      🥗 {salad}
    </div>

    {(saladProducts[salad] || [])
      .filter(product => {

        if (!product.trim()) return false;

        const key = [
          meal.id,
          "salad",
          salad,
          normalizeProductName(product),
        ].join("|");

        return !hiddenAccessoryProducts[key];

      })
      .map((product, index) => (

        <div
          key={`${salad}-${index}`}
          style={{
            display: "flex",
            gap: "6px",
            marginBottom: "6px",
          }}
        >

          <div
            style={{
              flex: 1,
              minWidth: 0,
              height: "34px",
              padding: "6px 8px",
              boxSizing: "border-box",
              border: "2px solid #000",
              borderRadius: "8px",
              backgroundColor: "#fff",
              color: "#000",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              overflowWrap: "anywhere",
              overflow: "hidden",
            }}
          >
            {product}
          </div>

          <button
            type="button"
            onClick={() =>
              toggleShoppingFlag(
                meal,
                product,
                index
              )
            }
            style={{
              width: "36px",
              height: "34px",
              flexShrink: 0,
              borderRadius: "8px",
              border: "2px solid #F57F17",
              backgroundColor: shoppingItems.some(
                item =>
                  normalizeProductName(item.product_name) ===
                  normalizeProductName(product)
              )
                ? "#FFB74D"
                : "#fff",
              color: "#000",
              cursor: "pointer",
            }}
          >
            🚩
          </button>

          <button
            type="button"
            onClick={() =>
              removeAccessoryProduct(
                meal,
                "salad",
                salad,
                product
              )
            }
            style={{
              width: "36px",
              height: "34px",
              flexShrink: 0,
              borderRadius: "8px",
              border: "2px solid #B71C1C",
              backgroundColor: "#EF5350",
              color: "#000",
              cursor: "pointer",
            }}
          >
            ❌
          </button>

        </div>

      ))}

  </div>

))}

    </div>
   ))}
  </div>
 ))}

</div>
      )}

  </div>
  );
}
// ============================================================
// data.js — The "database" of this frontend project.
// 1) GROUPS: the 8 blood groups.
// 2) CAN_DONATE_TO: compatibility — who each group can donate to.
//    (O- can donate to everyone = universal donor.)
// 3) SAMPLE_DONORS: 16 sample donors so search works immediately.
//    They are SAMPLE data (not real/verified people) and are
//    labelled as such on their cards.
// 4) store: saves/loads donors & requests in localStorage
//    (browser storage — no backend/database is used).
// ============================================================
const GROUPS = ["O+","O-","A+","A-","B+","B-","AB+","AB-"];
// Who each group can donate red cells to
const CAN_DONATE_TO = {
  "O-": GROUPS, "O+": ["O+","A+","B+","AB+"],
  "A-": ["A-","A+","AB-","AB+"], "A+": ["A+","AB+"],
  "B-": ["B-","B+","AB-","AB+"], "B+": ["B+","AB+"],
  "AB-": ["AB-","AB+"], "AB+": ["AB+"]
};

// Reverse table: who can RECEIVE from whom.
// CAN_RECEIVE_FROM["A+"] = ["O-","O+","A-","A+"] (all donors safe for A+).
// AB+ can receive from all 8 groups = universal recipient.
const CAN_RECEIVE_FROM = {};
for (const patient of GROUPS)
  CAN_RECEIVE_FROM[patient] = GROUPS.filter(donor => CAN_DONATE_TO[donor].includes(patient));
// Single safety check used everywhere: can this donor give to this patient?
// Unknown/invalid groups return false, so a wrong group can never "match".
const isCompatible = (donorGroup, patientGroup) =>
  GROUPS.includes(donorGroup) && GROUPS.includes(patientGroup) &&
  CAN_DONATE_TO[donorGroup].includes(patientGroup);

const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0,10); };

const SAMPLE_DONORS = [
  {name:"Aarav Sharma", group:"O+", age:24, city:"Bengaluru", phone:"9876543210", email:"aarav@example.com", lastDonation:daysAgo(150), available:true},
  {name:"Priya Nair", group:"O-", age:28, city:"Bengaluru", phone:"9876543211", email:"priya@example.com", lastDonation:daysAgo(200), available:true},
  {name:"Rohan Mehta", group:"A+", age:31, city:"Mumbai", phone:"9876543212", email:"rohan@example.com", lastDonation:daysAgo(40), available:true},
  {name:"Sneha Reddy", group:"B+", age:22, city:"Hyderabad", phone:"9876543213", email:"sneha@example.com", lastDonation:daysAgo(180), available:true},
  {name:"Karan Singh", group:"AB+", age:35, city:"Delhi", phone:"9876543214", email:"karan@example.com", lastDonation:daysAgo(120), available:true},
  {name:"Ananya Iyer", group:"A-", age:26, city:"Chennai", phone:"9876543215", email:"ananya@example.com", lastDonation:daysAgo(95), available:true},
  {name:"Vikram Patil", group:"B-", age:29, city:"Pune", phone:"9876543216", email:"vikram@example.com", lastDonation:daysAgo(300), available:false},
  {name:"Meera Joshi", group:"O+", age:23, city:"Pune", phone:"9876543217", email:"meera@example.com", lastDonation:daysAgo(110), available:true},
  {name:"Arjun Kumar", group:"AB-", age:27, city:"Bengaluru", phone:"9876543218", email:"arjun@example.com", lastDonation:daysAgo(160), available:true},
  {name:"Divya Menon", group:"A+", age:30, city:"Kochi", phone:"9876543219", email:"divya@example.com", lastDonation:daysAgo(20), available:true},
  {name:"Nikhil Verma", group:"B+", age:25, city:"Delhi", phone:"9876543220", email:"nikhil@example.com", lastDonation:daysAgo(140), available:true},
  {name:"Kavya Rao", group:"O+", age:21, city:"Hyderabad", phone:"9876543221", email:"kavya@example.com", lastDonation:daysAgo(365), available:true},
  {name:"Rahul Desai", group:"A+", age:33, city:"Mumbai", phone:"9876543222", email:"rahul@example.com", lastDonation:daysAgo(100), available:true},
  {name:"Ishita Gupta", group:"B+", age:24, city:"Jaipur", phone:"9876543223", email:"ishita@example.com", lastDonation:daysAgo(210), available:true},
  {name:"Manish Yadav", group:"O-", age:38, city:"Lucknow", phone:"9876543224", email:"manish@example.com", lastDonation:daysAgo(130), available:true},
  {name:"Pooja Kulkarni", group:"AB+", age:26, city:"Bengaluru", phone:"9876543225", email:"pooja@example.com", lastDonation:daysAgo(90), available:true},
];

// Clean one donor record loaded from localStorage. Returns null for
// anything unsafe/incomplete (wrong blood group, missing name/phone...),
// so corrupted or hand-edited storage can never show a wrong donor.
function cleanDonor(d) {
  if (!d || typeof d !== "object") return null;
  const name = String(d.name || "").trim();
  const city = String(d.city || "").trim();
  const phone = String(d.phone || "").replace(/\D/g, "").slice(-10);
  if (name.length < 2 || !city || !GROUPS.includes(d.group)) return null;
  if (!/^[6-9]\d{9}$/.test(phone)) return null;
  const age = Number(d.age);
  if (!Number.isInteger(age) || age < 18 || age > 65) return null;
  const last = typeof d.lastDonation === "string" ? d.lastDonation : "";
  return {
    name, group: d.group, age, city, phone,
    email: String(d.email || "").trim().toLowerCase(),
    weight: Number(d.weight) > 0 ? Number(d.weight) : "",
    lastDonation: /^\d{4}-\d{2}-\d{2}$/.test(last) ? last : "",
    available: d.available !== false,
    // "sample" = built-in example data; anything else = self-registered.
    // Neither is medically verified — cards say so clearly.
    source: d.source === "sample" ? "sample" : "self"
  };
}

const store = {
  get donors() {
    try {
      const v = JSON.parse(localStorage.getItem("lifedrop_donors"));
      if (!Array.isArray(v)) return null;              // corrupted -> reseed
      const clean = v.map(cleanDonor).filter(Boolean); // drop unsafe records
      return clean.length ? clean : null;
    } catch { return null; }
  },
  set donors(v) { try { localStorage.setItem("lifedrop_donors", JSON.stringify(v)); } catch {} },
  get requests() {
    try {
      const v = JSON.parse(localStorage.getItem("lifedrop_requests"));
      return Array.isArray(v) ? v.filter(r => r && GROUPS.includes(r.group)) : [];
    } catch { return []; }
  },
  set requests(v) { try { localStorage.setItem("lifedrop_requests", JSON.stringify(v)); } catch {} }
};

let donors = store.donors;
if (!donors) {
  donors = SAMPLE_DONORS.map(d => ({ ...d, source: "sample" }));
  store.donors = donors;
}

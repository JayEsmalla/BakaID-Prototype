export const today = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const study = (n) => "DDN-CATTLE-" + String(n).padStart(3, "0");
export const types = [
  "Deworming (Purga)",
  "Vaccination",
  "Disease surveillance",
  "Medication",
  "Other intervention",
];
export const asset = (name) => "assets/images/" + name + ".jpg";
const rows = [
  [
    "Philippine Native",
    "Female",
    4,
    "",
    "Chestnut coat, cream muzzle border, wide ears",
    "Bincungan",
    "Tagum City",
  ],
  [
    "Brahman",
    "Male",
    5,
    "DN-412",
    "Light gray coat, pendulous ears, dark muzzle",
    "New Visayas",
    "Panabo City",
  ],
  [
    "Holstein Cross",
    "Female",
    3,
    "",
    "Black and white coat, white facial blaze",
    "San Miguel",
    "Santo Tomas",
  ],
  [
    "Native Cross",
    "Female",
    6,
    "",
    "Golden tan coat, short horns",
    "Mankilam",
    "Tagum City",
  ],
];
function seed() {
  const cattle = rows.map(
    ([breed, sex, age, tag, marks, barangay, town], i) => ({
      id: study(i + 1),
      breed,
      sex,
      age,
      tag,
      marks,
      barangay,
      town,
      owner: "OWN-0" + (21 + i),
      photo: asset(i + 1),
      muzzles: [asset("nose" + (i + 1))],
      enrolled: i !== 3,
      history:
        i === 3
          ? []
          : [
              {
                date: "2026-0" + (8 - i) + "-12",
                type: types[0],
                details: "Oral anthelmintic administered",
                staff: "Dr. Ana Reyes",
                notes: "Routine farm visit.",
              },
              {
                date: "2026-03-0" + (i + 1),
                type: types[i + 1],
                details: [
                  "Hemorrhagic septicemia vaccine",
                  "Surveillance sample collected",
                  "Topical wound care",
                ][i],
                staff: "Leo Santos",
                notes: "",
              },
            ],
    }),
  );
  return {
    cattle,
    activity: [12, 68, 182].map((minutes, i) => ({
      id: cattle[i].id,
      time: Date.now() - minutes * 60000,
      status: i === 1 ? "Uncertain" : "Verified",
    })),
  };
}
const key = "bakaid.demo.v1";
export let db = JSON.parse(localStorage.getItem(key) || "null") || seed();
export function save(change) {
  const next = structuredClone(db);
  change(next);
  localStorage.setItem(key, JSON.stringify(next));
  db = next;
}
export const find = (id) => db.cattle.find((c) => c.id === id);
export const person = "Miguel Santos";
export const office = "Provincial Veterinarian’s Office · Davao del Norte";

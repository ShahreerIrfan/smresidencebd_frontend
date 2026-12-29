import aloghor from "../../../public/images/home/aloghor.webp";
import fullFlat from "../../../public/images/home/full-flat.webp";
import krishnachura from "../../../public/images/home/krishnachura-residence.webp";
import privateRoom from "../../../public/images/home/private-room.webp";
import sharedSeat from "../../../public/images/home/shared-seat.webp";
import southBalcony from "../../../public/images/home/south-balcony.webp";

export const types = [
  {
    name: "সিট",
    line: "শেয়ার করা ঘরে নিজের একটা খাট, একটা টেবিল। পড়াশোনা বা প্রথম চাকরির সময়টার জন্য।",
    image: sharedSeat,
    alt: "জানালার দুই পাশে দুটি খাট ও পড়ার টেবিলসহ শেয়ার করা ঘর",
  },
  {
    name: "রুম",
    line: "দরজা বন্ধ করলে পুরোটাই আপনার। একা থাকতে চাইলে এটাই ভালো।",
    image: privateRoom,
    alt: "কাঠের খাট, আলমারি ও বড় জানালাসহ আলাদা শোবার ঘর",
  },
  {
    name: "পুরো ফ্ল্যাট",
    line: "বসার ঘর, খাবার ঘর, বারান্দা সব মিলিয়ে গোটা বাসা। পরিবার নিয়ে ওঠার জন্য।",
    image: fullFlat,
    alt: "বেতের সোফা ও কাঠের টেবিলসহ ফ্ল্যাটের বসার ঘর",
  },
];

export const listings = [
  {
    name: "কৃষ্ণচূড়া নিবাস",
    area: "ধানমন্ডি",
    type: "সিট",
    rent: "৪,৫০০",
    note: "গেটের পাশে ফুলগাছ, ইটের পুরোনো ধাঁচের বাড়ি। গাছের ছায়া পড়ে সামনের রাস্তায়।",
    image: krishnachura,
    alt: "ফুলগাছের আড়ালে লাল ইটের চারতলা বাড়ি",
  },
  {
    name: "আলোঘর",
    area: "মিরপুর",
    type: "রুম",
    rent: "৯,০০০",
    note: "দেয়ালজোড়া জানালা, তাই দিনের বেলা বাতি লাগে না।",
    image: aloghor,
    alt: "বড় জানালা দিয়ে রোদ আসা বসার ঘর, জানালার ধারে টবের গাছ",
  },
  {
    name: "দক্ষিণ বারান্দা",
    area: "উত্তরা",
    type: "পুরো ফ্ল্যাট",
    rent: "২৪,০০০",
    note: "প্রতি তলায় খোলা বারান্দা, সামনে গাছপালা।",
    image: southBalcony,
    alt: "পোড়ামাটি রঙের খাড়া পাতের নকশা করা সাদা ছয়তলা ভবন",
  },
];

export const steps = [
  ["অ্যাকাউন্ট খুলুন", "নাম আর মোবাইল নম্বর দিয়ে শুরু।"],
  ["বাসা বাছুন", "এলাকা আর বাজেট মিলিয়ে দেখুন কোনটা মানায়।"],
  ["আবেদন জমা দিন", "যে বাসা পছন্দ, সেটার জন্য অনলাইনেই আবেদন।"],
  ["উত্তর জানুন", "আবেদন কোন পর্যায়ে আছে, অ্যাকাউন্টেই দেখা যাবে।"],
];

export const papers = [
  "এনআইডি, পাসপোর্ট বা জন্মনিবন্ধনের যেকোনো একটি",
  "স্থায়ী ও বর্তমান ঠিকানা",
  "জরুরি যোগাযোগের একজনের নাম ও নম্বর",
];

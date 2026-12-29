import type { FaqEntry } from "./faq.types";

export const faqHeading = {
  eyebrow: "সাধারণ জিজ্ঞাসা",
  lineOne: "আপনার প্রশ্ন,",
  lineTwo: "আমাদের উত্তর",
  description: "বাসা ভাড়া নেওয়ার আগে আপনার প্রয়োজনীয় সকল তথ্য জেনে নিন।",
};

export const faqContact = {
  title: "আরও কিছু জানতে চান?",
  text: "আমাদের সঙ্গে সরাসরি যোগাযোগ করুন।",
  cta: "যোগাযোগ করুন",
  // There is no contact page or section yet; same target as the navbar link.
  href: "#contact",
};

// Provisional answers; edit here without touching the components.
export const faqs: FaqEntry[] = [
  {
    id: "requirements",
    question: "বাসা ভাড়া নেওয়ার জন্য কী কী প্রয়োজন?",
    answer: "প্রয়োজনীয় ব্যক্তিগত তথ্য ও পরিচয়পত্র দিয়ে ভাড়ার আবেদন করতে পারবেন।",
  },
  {
    id: "visit",
    question: "বাসা ভাড়া নেওয়ার আগে কি সরাসরি দেখতে পারব?",
    answer: "বাসা পরিদর্শনের সময় নির্ধারণের জন্য আমাদের সঙ্গে যোগাযোগ করুন।",
  },
  {
    id: "advance",
    question: "অগ্রিম কত মাসের ভাড়া দিতে হবে?",
    answer: "অগ্রিম ভাড়ার পরিমাণ সংশ্লিষ্ট বাসার ভাড়ার শর্ত অনুযায়ী নির্ধারিত হবে।",
  },
  {
    id: "bills",
    question: "বিদ্যুৎ, পানি ও গ্যাস বিল কি ভাড়ার অন্তর্ভুক্ত?",
    answer: "বাসার ধরন ও ভাড়ার শর্ত অনুযায়ী অন্যান্য বিল নির্ধারিত হবে।",
  },
  {
    id: "leaving",
    question: "কীভাবে বাসা পরিবর্তন বা ছাড়তে পারব?",
    answer:
      "ভাড়ার চুক্তিতে উল্লেখিত নিয়ম অনুযায়ী বাসা পরিবর্তন বা ছাড়ার আবেদন করতে পারবেন।",
  },
];

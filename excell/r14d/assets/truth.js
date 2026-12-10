/* EXCELL TRUTH, public copy for the website (built preview by 01-website/build.py).
   MASTER = 00-truth/excell-truth.json (via 00-truth/build_truth.py). Do not edit here; rebuild instead.
   This copy holds only confirmed facts (plus interim_ok hours): no sources, notes, internal numbers, or anything unconfirmed.
     EXCELL_TRUTH.get('prices.hyperbaric')   -> 125, or null if not confirmed
     EXCELL_TRUTH.price('prices.hyperbaric') -> "$125", or null
     EXCELL_TRUTH.status('prices.hyperbaric') -> "confirmed" (unconfirmed items are absent, so get() returns null) */
window.EXCELL_TRUTH = (function(){
  var data = {
 "business": {
  "name": {
   "value": "Excell Sports Chiropractic",
   "status": "confirmed"
  },
  "doctor": {
   "value": "Dr. Marcus McCray, D.C.",
   "status": "confirmed"
  },
  "address": {
   "value": {
    "street": "1315 W 86th St, Ste D",
    "city": "Indianapolis",
    "state": "IN",
    "zip": "46260"
   },
   "status": "confirmed"
  },
  "phoneDisplay": {
   "value": "(317) 661-3478",
   "status": "confirmed"
  },
  "phoneTel": {
   "value": "+13176613478",
   "status": "confirmed"
  },
  "bookUrl": {
   "value": "https://practice.chirotouch.com/portal/ExcellSportsChiropracticRehab",
   "status": "confirmed"
  },
  "hours": {
   "value": [
    {
     "day": "Monday",
     "open": "9:00 AM-1:00 PM, 3:00-6:00 PM"
    },
    {
     "day": "Tuesday",
     "open": "1:00-6:00 PM"
    },
    {
     "day": "Wednesday",
     "open": "9:00 AM-1:00 PM, 3:00-6:00 PM"
    },
    {
     "day": "Thursday",
     "open": "10:00 AM-2:00 PM"
    },
    {
     "day": "Friday",
     "open": "9:00 AM-5:00 PM"
    },
    {
     "day": "Saturday",
     "open": "Closed"
    },
    {
     "day": "Sunday",
     "open": "Closed"
    }
   ],
   "status": "confirmed"
  },
  "booksWithoutReferral": {
   "value": true,
   "status": "confirmed"
  },
  "onlineBookingAnyTime": {
   "value": "Book online any time, day or night.",
   "status": "confirmed"
  },
  "bookAsGuestStep": {
   "value": "On the ChiroTouch booking page, new patients scroll down and tap 'Book as Guest.'",
   "status": "confirmed"
  },
  "payBillUrl": {
   "value": "https://checkout.square.site/merchant/7SWKF7JM2Y04E/checkout/HPW37YWI6WMLFIDFZXV4T6M4",
   "status": "confirmed"
  },
  "shopUrl": {
   "value": "https://excellsportschiro.square.site/",
   "status": "confirmed"
  },
  "email": {
   "value": "frontdesk@excellsportschiro.com",
   "status": "confirmed"
  },
  "paymentMethods": {
   "value": "Card, cash or check",
   "status": "confirmed"
  }
 },
 "prices": {
  "newPatientExam": {
   "value": 150,
   "status": "confirmed"
  },
  "adjustment": {
   "value": 75,
   "status": "confirmed"
  },
  "typicalFirstVisit": {
   "value": 225,
   "status": "confirmed"
  },
  "xrayPerRegion": {
   "value": 90,
   "status": "confirmed"
  },
  "extraTherapyEach": {
   "value": 65,
   "status": "confirmed"
  },
  "followUpRange": {
   "value": "75-140",
   "status": "confirmed"
  },
  "dryNeedling": {
   "value": 60,
   "status": "confirmed"
  },
  "cupping30": {
   "value": 65,
   "status": "confirmed"
  },
  "decompression": {
   "value": 75,
   "status": "confirmed"
  },
  "hyperbaric": {
   "value": 125,
   "status": "confirmed"
  },
  "membership2": {
   "value": 106,
   "status": "confirmed"
  },
  "membership4": {
   "value": 212,
   "status": "confirmed"
  },
  "memberDiscountPct": {
   "value": 10,
   "status": "confirmed"
  }
 },
 "membershipTerms": {
  "terms": {
   "value": [
    "Starts after your first exam and first adjustment",
    "Card on file, billed the same day each month",
    "3-month minimum, then stay or stop",
    "After 3 months you can pause (vacation, surgery) at no charge",
    "Unused adjustments roll over",
    "Family members who are patients here can share your visits",
    "Members get 10% off other services and products, including hyperbaric and decompression"
   ],
   "status": "confirmed"
  },
  "currentMembersKeepPrice": {
   "value": true,
   "status": "confirmed"
  },
  "noPrepaidPlans": {
   "value": true,
   "status": "confirmed"
  }
 },
 "insurance": {
  "summary": {
   "value": "Cigna in-network. HSA and FSA cards welcome. We do not take Medicare or Medicaid.",
   "status": "confirmed"
  },
  "goodFaithEstimateLine": {
   "value": "Paying yourself? You have the right to a written Good Faith Estimate. Just ask.",
   "status": "confirmed"
  }
 },
 "team": {
  "members": {
   "value": [
    {
     "name": "Dr. Marcus McCray, D.C.",
     "role": "Chiropractor and owner"
    },
    {
     "name": "Debbie",
     "role": "Front desk"
    }
   ],
   "status": "confirmed"
  }
 },
 "credentials": {
  "dc": {
   "value": "Doctor of Chiropractic (D.C.)",
   "status": "confirmed"
  },
  "ccep": {
   "value": "Certified Chiropractic Extremity Practitioner",
   "status": "confirmed"
  },
  "colts": {
   "value": "Team Chiropractor, Indianapolis Colts",
   "status": "confirmed"
  },
  "teamUSA": {
   "value": "Team USA Track & Field",
   "status": "confirmed"
  }
 },
 "about": {
  "whyChiropractic": {
   "value": "To help people in an effective, drugless profession.",
   "status": "confirmed"
  },
  "philosophy": {
   "value": "What I do is so simple people can't believe it works: no surgery, no pills. I make sure the spine can function so your body can function.",
   "status": "confirmed"
  },
  "lastStop": {
   "value": "Most people come to a chiropractor last, after trying everything else.",
   "status": "confirmed"
  },
  "examFirst": {
   "value": "Exam and diagnosis first; refers out when that's right.",
   "status": "confirmed"
  },
  "referralShare": {
   "value": "Almost all new patients come by referral",
   "status": "confirmed"
  }
 },
 "firstVisit": {
  "forms": {
   "value": "Booking online or by phone sends electronic new-patient forms (5-15 minutes, phone or app). Submit them before your visit and you can arrive right at your appointment time.",
   "status": "confirmed"
  },
  "bring": {
   "value": "Old X-rays or MRI reports, if you have them.",
   "status": "confirmed"
  },
  "xraysOnlyIfNeeded": {
   "value": true,
   "status": "confirmed"
  },
  "sameDayTreatment": {
   "value": "If I can help, we will usually start treatment that same day.",
   "status": "confirmed"
  }
 },
 "services": {
  "elbowKneeApproach": {
   "value": "Assess first to rule out a break or tear (X-ray on site, refer out if needed), then alignment check and adjustment if needed, then soft tissue work: trigger point, dry needling, instrument-assisted scraping (Graston-style), high-energy inductive therapy (HEIT), kinesio taping and cupping.",
   "status": "confirmed"
  },
  "dryNeedling": {
   "value": "Done by Dr. McCray (certified). A dry-needling appointment includes the adjustment; book it on its own.",
   "status": "confirmed"
  },
  "cupping": {
   "value": "Done by Dr. McCray. 30-minute session.",
   "status": "confirmed"
  },
  "customOrthotics": {
   "value": "Custom orthotics: yes, offered.",
   "status": "confirmed"
  },
  "kneeUrgentCareList": {
   "value": [
    "You can't put weight on the leg after an injury",
    "The knee swelled up fast, locks, or gives way",
    "It's hot, red and swollen, especially with a fever, or your calf is swollen and painful"
   ],
   "status": "confirmed"
  },
  "officeClosures": {
   "value": "Doc posts office closures himself (office-note spot).",
   "status": "confirmed"
  },
  "massage": {
   "value": {
    "show": false,
    "text": "No massage therapist on staff right now; we can refer you."
   },
   "status": "confirmed"
  },
  "decompression": {
   "value": "Vertical spinal decompression (Protec). Used for some neck and low-back disc problems, after an exam.",
   "status": "confirmed"
  },
  "hyperbaric": {
   "value": "Soft-sided (mild) hyperbaric chamber.",
   "status": "confirmed"
  },
  "otherServices": {
   "value": [
    "Exercise rehabilitation",
    "Myofascial release",
    "HEIT",
    "AllCore",
    "Stretch"
   ],
   "status": "confirmed"
  }
 },
 "app": {
  "iphoneUrl": {
   "value": "https://apps.apple.com/us/app/excell-sports-chiropractic/id6444155919",
   "status": "confirmed"
  },
  "mainJob": {
   "value": "He assigns exercise videos to each patient in the app.",
   "status": "confirmed"
  },
  "qrTarget": {
   "value": "https://excellsportschiro.com/app",
   "status": "confirmed"
  }
 },
 "brand": {
  "orange": {
   "value": "#EF8903 (Pantone 144 C)",
   "status": "confirmed"
  },
  "navy": {
   "value": "#06205C (Pantone 281 C)",
   "status": "confirmed"
  },
  "fonts": {
   "value": "Barlow Condensed (headings), Inter (body)",
   "status": "confirmed"
  },
  "taglines": {
   "value": [
    "Be Active. Stay Active.",
    "We won't waste your time."
   ],
   "status": "confirmed"
  },
  "referralLine": {
   "value": "Referred by a friend? You're in the right place.",
   "status": "confirmed"
  },
  "helloScript": {
   "value": "Hi, I'm Dr. Marcus McCray. If someone sent you here, thank you for trusting them and me. At your first visit, I'll listen to you, examine you, and tell you what I find before we do anything. If I can help, we will usually start treatment that same day. If you'd be better off someplace else because you need to be referred out, I will point you in the right direction. Thank you for being here.",
   "status": "confirmed"
  }
 },
 "reviews": {
  "policy": {
   "value": "Every patient gets asked. No gating, no rewards.",
   "status": "confirmed"
  }
 }
};
  function node(path){ var p = path.split('.'), o = data; for (var i=0;i<p.length;i++){ if(!o) return null; o = o[p[i]]; } return o || null; }
  function draft(){ try { return /[?&]draft=1/.test(location.search); } catch(e){ return false; } }
  return {
    data: data, draft: draft, node: node,
    status: function(path){ var n = node(path); return n ? n.status : null; },
    get: function(path){ var n = node(path); if(!n) return null; return (n.status === 'confirmed' || n.interim_ok) ? n.value : null; },
    price: function(path){ var v = this.get(path); if (v === null || v === undefined) return null; return '$' + v; }
  };
})();

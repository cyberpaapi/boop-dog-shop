import React, { useState } from "react";
import { Planner, plans } from "./PupScenes";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Heart,
  House,
  Users,
  Dog,
  Scissors,
  Coffee,
  NotebookPen,
  ShoppingBag,
  MapPin,
  Package,
  Mail,
  Sun,
  Backpack,
  PawPrint,
  MessageCircle,
} from "lucide-react";
import { Interest } from "./Adoption";

const guides = {
  cafe: {
    title: "Before you visit",
    heading: "Plan a cafe visit",
    color: "var(--coffee)",
    tips: [
      [
        Users,
        "Find a table that fits",
        "Count everyone coming along, paws included. If you’re bringing a large dog, mention it so there’s room beside the table.",
      ],
      [
        Coffee,
        "Pick your kind of afternoon",
        "Catching up over coffee or celebrating a birthday? Ask about a quieter corner, group seating or bringing a cake.",
      ],
      [
        Dog,
        "Pack for your plus-one",
        "Bring a lead, clean-up bags and a familiar mat. Check which treats you can bring and whether water bowls are available.",
      ],
    ],
    faq: [
      [
        "Can I come without a dog?",
        "Tell us how many people are coming and enter zero dogs in your message. You can also ask about seating away from other tables with dogs.",
      ],
      [
        "What if my dog prefers a little space?",
        "Ask about quieter hours or a table near an exit. Mention whether your dog needs distance from other dogs when you arrive.",
      ],
      [
        "How do I know my table is booked?",
        "Your reference lets you check the enquiry. Wait for the cafe to confirm the date, time and seating before travelling. This demo doesn’t reserve tables.",
      ],
    ],
  },
  clinic: {
    title: "Before you visit",
    heading: "Request a clinic visit",
    color: "var(--sea)",
    tips: [
      [
        CalendarDays,
        "Choose a visit",
        "Select a first visit, a routine check-up or a follow-up. Add a second time that works for you if your first choice is busy.",
      ],
      [
        NotebookPen,
        "Gather your records",
        "Ask which vaccination records and past reports to bring in person. Keep medical details and documents out of this form.",
      ],
      [
        Dog,
        "Plan a calm arrival",
        "Let the team know if your dog needs a quiet waiting space or time to get comfortable with someone new.",
      ],
    ],
    faq: [
      [
        "Can I bring two dogs together?",
        "Include both names and ask whether the team can arrange consecutive slots. Confirm the time needed for each dog before arriving.",
      ],
      [
        "What should I ask about fees?",
        "Ask for the consultation fee and which services are priced separately. There’s no charge for sending this enquiry.",
      ],
      [
        "Is this for urgent help?",
        "This inbox is for planning visits only. For urgent help, contact a local emergency veterinary clinic directly.",
      ],
    ],
  },
  spa: {
    title: "Before you visit",
    heading: "Plan a groom",
    color: "var(--bath)",
    tips: [
      [
        Scissors,
        "Tell us about their coat",
        "Short and smooth, wiry or a cloud of curls? Include your dog’s size and coat type so the groomer can estimate the time.",
      ],
      [
        PawPrint,
        "Share the little things",
        "Does your dog love the bath but avoid the dryer? Mention sensitive spots, favourite rewards and anything that helps them settle.",
      ],
      [
        Clock3,
        "Plan pick-up",
        "Ask how long the visit might take, what’s included in the price and when to come back for your dog.",
      ],
    ],
    faq: [
      [
        "What if it’s their first groom?",
        "Select First groom and share how brushing goes at home. Ask whether a shorter introduction is possible.",
      ],
      [
        "How do I describe the trim I want?",
        "Mention the length you’d like to keep and any areas you’d like left alone. Bring a reference photo to discuss in person.",
      ],
      [
        "Can I ask about just one service?",
        "Yes. Pick the closest option and tell us what you need, such as a nail trim. Ask for the time and cost of that service on its own.",
      ],
    ],
  },
  boarding: {
    title: "Before you pack",
    heading: "Check your dates",
    color: "var(--stay)",
    tips: [
      [
        House,
        "Walk us through a day",
        "Start with breakfast, walks and naps. Tell us where your dog sleeps and how they feel about meeting other dogs.",
      ],
      [
        Backpack,
        "Make a packing list",
        "Check whether to bring labelled food, a favourite blanket and vaccination records. Ask which toys can stay overnight.",
      ],
      [
        CalendarDays,
        "Arrange the handover",
        "Add your preferred drop-off and pick-up times. Confirm the overnight rate, arrival instructions and who can collect your dog.",
      ],
    ],
    faq: [
      [
        "Can we meet the team first?",
        "Ask about a tour or a short introductory visit. Share whether your dog has stayed away from home before.",
      ],
      [
        "What if our travel dates change?",
        "Keep your request reference and include it in a message through Contact us. Share both the original dates and the new ones.",
      ],
      [
        "When is the stay confirmed?",
        "The team needs to check space and discuss your dog’s routine first. A demo reference does not hold a place.",
      ],
    ],
  },
  adopt: {
    title: "Life together",
    color: "var(--yellow)",
    intro:
      "Think about an ordinary Tuesday with a dog. Who’s up for the first walk, who’s home at lunchtime, and where will your new friend sleep?",
    tips: [
      [
        Sun,
        "Your everyday routine",
        "Tell us about time at home, walks and the parts of your day when a dog would be alone.",
      ],
      [
        House,
        "Everyone under one roof",
        "Include other pets, children and the people who’ll share care. Check that everyone is ready before scheduling a meeting.",
      ],
      [
        Heart,
        "The first meeting",
        "Ask about the dog’s favourite games, what makes them nervous and the routine they already know. Take time to see how you feel together.",
      ],
    ],
    faq: [
      [
        "How can I compare dogs?",
        "Tap the heart on each profile, then open Saved dogs in the menu. Your list stays in this browser.",
      ],
      [
        "What happens after I apply?",
        "Save the AD- reference and look up your application with your email. Staff can review the match and update its status. All profiles here are examples.",
      ],
    ],
  },
  welfare: {
    title: "Ways to help",
    color: "var(--sky)",
    intro:
      "Animal Police is independent of Ohh My Dog’s services. Choose the kind of support you can offer and tell us where you’re based.",
    tips: [
      [
        Heart,
        "Volunteer your time",
        "Offer to write adoption profiles, take photos or help at a meet-up. Include your neighbourhood and the days you’re usually free.",
      ],
      [
        House,
        "Open your home",
        "For fostering, tell us how long you can host, who shares your space and whether there are other dogs at home.",
      ],
      [
        MessageCircle,
        "Agree on support",
        "Before a placement, discuss supplies, transport, care costs and who to contact if plans change.",
      ],
    ],
  },
  contact: {
    title: "What’s on your mind?",
    color: "var(--stay)",
    intro: "A few details help us direct your question to the right person.",
    tips: [
      [
        Dog,
        "Finding a dog",
        "Include a name from the directory or tell us about the kind of companion you’re looking for.",
      ],
      [
        CalendarDays,
        "Changing a visit",
        "Include the service, your AD- reference and an alternative date or time.",
      ],
      [
        ShoppingBag,
        "An existing order",
        "Share your BP- reference and the item name. Leave payment details and your full delivery address out of the message.",
      ],
    ],
  },
  shop: {
    title: "Shopping help",
    heading: "Ask about an item",
    color: "var(--lavender)",
    intro:
      "Ask us about a product before you order or send a question about something already in your bag.",
    tips: [
      [
        Package,
        "Choosing the right fit",
        "Include the item name and what you’re trying to size. Add any measurements you already have.",
      ],
      [
        MapPin,
        "Delivery questions",
        "Include your city and the product you’re looking at. Leave your full address for checkout.",
      ],
      [
        Mail,
        "Already ordered?",
        "Include the BP- order number in your message. Use Track order in the shop menu for shipment updates.",
      ],
    ],
  },
};
export function Guide({
  subject,
  onSubject,
  topic,
  kind,
  intro,
  setKind,
  dog,
  choices,
  loading,
}) {
  const g = guides[topic];
  const [draft, setDraft] = useState(null);
  function addNote(note, role, people) {
    if (topic === "welfare") setKind(role);
    setDraft({ note, people });
  }
  return (
    <section
      className={"visitGuide guide-" + topic}
      style={{ "--tint": g.color }}
    >
      <div className="container guideGrid">
        <div className="tips">
          <h2>{g.title}</h2>
          <p>{intro || g.intro}</p>
          {g.tips.map(([Icon, label, body]) => (
            <div className="tip" key={label}>
              <span className="tipIcon">
                <Icon strokeWidth={2.2} />
              </span>
              <div>
                <h3>{label}</h3>
                <p>{body}</p>
              </div>
            </div>
          ))}
          <a className="link" href="/applications">
            Track a request <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="formWrap">
          {setKind && (
            <div className="roles">
              {["Volunteer", "Foster"].map((role) => (
                <button
                  key={role}
                  aria-pressed={kind === role}
                  onClick={() => setKind(role)}
                >
                  {role}
                </button>
              ))}
            </div>
          )}
          <Interest
            inline
            key={dog?.id || "request"}
            draft={draft}
            subject={subject}
            onSubject={onSubject}
            kind={kind}
            heading={
              g.heading || (topic === "contact" ? "Send a message" : undefined)
            }
            dog={dog}
            choices={dog ? undefined : choices}
            loading={loading}
            shop={topic === "shop"}
          />
        </div>
        {plans[topic] && <Planner topic={topic} addNote={addNote} />}
        {g.faq && (
          <div className="visitFAQ questions">
            <h2>Common questions</h2>
            <div>
              {g.faq.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

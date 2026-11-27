export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/config/store";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-12">
      <h1 className="text-6xl leading-[0.95] sm:text-7xl lg:col-span-5">About {store.name}</h1>
      <div className="space-y-6 text-lg leading-relaxed lg:col-span-6 lg:col-start-7">
        <p className="font-display text-3xl leading-snug">We sell clothes the old way: you ask, we answer, you decide.</p>
        <p className="text-muted">{store.name} is a clothing store built around three things: quality of fabric, honest style and customers who leave satisfied. We choose each piece for how it is cut, how it wears and how it washes, and we would rather stock fewer things well than many things badly.</p>
        <p className="text-muted">This website is our catalogue, not a checkout. When something catches your eye, tap Interested and leave your name and mobile number. The dealer will call to talk through sizes, colours and prices, and to arrange how you would like to see or collect it.</p>
        <p className="text-muted">Your number is shared only with the dealer, only for that enquiry.</p>
        <Link href="/collections" className="btn btn-accent">Browse Collection</Link>
      </div>
    </div>
  );
}

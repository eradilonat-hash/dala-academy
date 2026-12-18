"use client";
import { Medals } from "./medals";
import { MapView } from "./mapview";
import Hero from "./hero";
import { Go } from "./base";
import { Eras, Courses, Videos, Games, Reveal } from "./sections";
export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Eras />
      <section className="sand">
        <Courses />
      </section>
      <section className="dark">
        <div className="wrap block">
          <div className="title between">
            <h2>Тарихты тамашала</h2>
            <Go gold href="/videos">
              Барлық бейне
            </Go>
          </div>
          <Videos />
        </div>
      </section>
      <section className="wrap block">
        <div className="title between">
          <h2>Уақытқа саяхат</h2>
          <Go href="/map">Картаны ашу</Go>
        </div>
        <MapView />
      </section>
      <section className="sand">
        <div className="wrap block">
          <h2 className="title">Ойна және үйрен</h2>
          <Games />
        </div>
      </section>
      <section className="wrap block">
        <div className="between title">
          <h2>Біліміңді шыңда</h2>
          <Go href="/achievements">Жетістіктерім</Go>
        </div>
        <Medals compact />
      </section>
      <section className="final dark">
        <div className="wrap block stack">
          <h2>Сенің тарихқа саяхатың бүгін басталады.</h2>
          <Go href="/courses" gold>
            Оқуды бастау
          </Go>
        </div>
      </section>
      <Reveal />
    </main>
  );
}

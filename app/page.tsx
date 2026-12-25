import Link from "next/link";
import { CourseFlipper, CourseStrip } from "@/components/home-courses";
import { DINNER_PRICE } from "@/lib/booking";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="say">
          <h1>Five plates, one seating, seven o’clock</h1>
          <p className="lead">
            A twenty-two chair dining room, open Wednesday to Saturday. Dinner is ${DINNER_PRICE} and everyone sits down
            together.
          </p>
          <div className="acts">
            <Link className="btn" href="/menu">See the menu</Link>
            <Link href="/reserve">Reserve a table</Link>
          </div>
          <p className="note">
            Concept site. Sorrel Row is an invented restaurant; its menu, prices and details are samples.
          </p>
        </div>
        <CourseFlipper />
      </section>
      <section className="tint">
        <div className="in">
          <h2>This week’s menu</h2>
          <CourseStrip />
        </div>
      </section>
      <section className="doors">
        <div className="dark">
          <div className="in">
            <h2>Take the whole room</h2>
            <p className="lead">Private dinners for eight to twenty-two, on the nights we are usually closed.</p>
            <Link className="btn" href="/private">Plan a private dinner</Link>
          </div>
        </div>
        <div>
          <div className="in">
            <h2>Give someone dinner</h2>
            <p className="lead">Choose a dish for the front, write the message and see the card as you go.</p>
            <Link className="btn" href="/gifts">Design a gift card</Link>
          </div>
        </div>
      </section>
    </>
  );
}

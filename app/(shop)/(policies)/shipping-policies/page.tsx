export default function ShippingPolicies() {
  return (
    <>
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="space-y-10 font-bold uppercase tracking-wide text-neutral-900">
          {/* HEADER */}
          <div className="space-y-4 border-b pb-8">
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              SHIPPING POLICY
            </h1>

            <p className="max-w-3xl text-sm leading-7 text-neutral-600 sm:text-base">
              WE OPERATE OUT OF 3 FULFILLMENT CENTERS TO ENSURE YOUR ORDERS
              REACH YOU AS QUICKLY AS POSSIBLE.
            </p>
          </div>

          {/* 1. ORDER PROCESSING */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">1. ORDER PROCESSING</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              ALL ORDERS ARE PROCESSED WITHIN 3–5 BUSINESS DAYS.
            </p>

            <div className="rounded-xl bg-neutral-100 p-5">
              <p className="mb-3 text-sm">YOU WILL RECEIVE:</p>

              <ul className="space-y-3 text-sm leading-6 text-neutral-700">
                <li>• A CONFIRMATION EMAIL ONCE YOUR ORDER IS PLACED.</li>
                <li>
                  • A SECOND EMAIL WITH A TRACKING NUMBER ONCE YOUR ORDER HAS
                  BEEN SHIPPED OUT.
                </li>
              </ul>
            </div>
          </section>

          {/* 2. SHIPPING ESTIMATES */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">2. SHIPPING ESTIMATES</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              SHIPPING TIMES DEPEND ON YOUR LOCATION AND WHICH CENTER IS
              FULFILLING YOUR ORDER.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border p-5">
                <p className="mb-2 text-sm font-black">LAGOS ORDERS</p>
                <p className="text-sm leading-6 text-neutral-600">
                  DELIVERY TAKES 5–7 WORKING DAYS AFTER ORDER PROCESSING.
                </p>
              </div>

              <div className="rounded-xl border p-5">
                <p className="mb-2 text-sm font-black">INTERSTATE ORDERS</p>
                <p className="text-sm leading-6 text-neutral-600">
                  DELIVERY TAKES 7–10 WORKING DAYS AFTER ORDER PROCESSING.
                </p>
              </div>
            </div>

            <p className="rounded-xl bg-neutral-100 p-5 text-sm leading-6 text-neutral-600">
              NOTE: DELIVERY TIMES ARE ESTIMATES AND MAY VARY DUE TO CARRIER
              DELAYS.
            </p>
          </section>

          {/* 3. SHIPPING ORIGINS */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">
              3. SHIPPING ORIGINS & INVENTORY
            </h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              TO PROVIDE THE BEST SERVICE, WE SHIP ORDERS FROM THE CENTER
              CLOSEST TO YOU THAT HAS THE ITEM IN STOCK.
            </p>
          </section>

          {/* 4. PRE-ORDERS */}
          <section className="space-y-5">
            <h2 className="text-xl font-black">4. PRE-ORDERS</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              SOME ITEMS MAY BE OFFERED AS PRE-ORDERS.
            </p>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              PRE-ORDER ITEMS ARE NOT IN STOCK AT THE TIME OF PURCHASE AND
              REQUIRE ADDITIONAL PROCESSING TIME.
            </p>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              ESTIMATED SHIPPING TIMELINES FOR PRE-ORDERS WILL BE CLEARLY
              COMMUNICATED VIA EMAIL TO CUSTOMERS.
            </p>

            <div className="rounded-xl bg-neutral-100 p-5">
              <p className="mb-3 text-sm font-black">
                ORDERS CONTAINING PRE-ORDER ITEMS MAY BE:
              </p>

              <ul className="space-y-3 text-sm leading-6 text-neutral-700">
                <li>• SHIPPED ONCE ALL ITEMS ARE AVAILABLE.</li>
                <li>• SPLIT INTO MULTIPLE SHIPMENTS AT OUR DISCRETION.</li>
              </ul>
            </div>

            <div className="rounded-xl border-2 p-5">
              <p className="mb-3 text-sm font-black">IMPORTANT:</p>

              <ul className="space-y-3 text-sm leading-6 text-neutral-700">
                <li>
                  • PROCESSING AND SHIPPING TIMELINES FOR PRE-ORDERS MAY EXCEED
                  STANDARD DELIVERY ESTIMATES.
                </li>
                <li>
                  • DELAYS MAY OCCUR DUE TO PRODUCTION OR SUPPLY CHAIN FACTORS.
                </li>
                <li>
                  • BY PLACING A PRE-ORDER, YOU ACKNOWLEDGE AND ACCEPT THE
                  EXTENDED WAITING PERIOD.
                </li>
              </ul>
            </div>
          </section>

          {/* 5. CUSTOMS */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">5. CUSTOMS, DUTIES & TAXES</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              405 IS NOT RESPONSIBLE FOR ANY CUSTOMS OR TAXES APPLIED TO YOUR
              ORDER.
            </p>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              ALL FEES IMPOSED DURING OR AFTER SHIPPING, INCLUDING TARIFFS AND
              TAXES, ARE THE RESPONSIBILITY OF THE CUSTOMER.
            </p>
          </section>

          {/* 6. DAMAGES */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">6. DAMAGED ORDERS</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              IF YOUR ORDER ARRIVES DAMAGED:
            </p>

            <ul className="space-y-3 text-sm leading-6 text-neutral-700">
              <li>• SAVE ALL PACKAGING MATERIALS AND DAMAGED ITEMS.</li>
              <li>
                • CONTACT US IMMEDIATELY AT{" "}
                <a
                  href="mailto:405rewritetheworld@gmail.com"
                  className="underline underline-offset-4 hover:opacity-70"
                >
                  405REWRITETHEWORLD@GMAIL.COM
                </a>
                .
              </li>
              <li>• INCLUDE CLEAR PHOTOS OF THE PACKAGE AND PRODUCT.</li>
            </ul>
          </section>

          {/* 7. SHIPPING ADDRESS */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">7. SHIPPING ADDRESS ACCURACY</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              CUSTOMERS ARE RESPONSIBLE FOR PROVIDING A COMPLETE AND ACCURATE
              SHIPPING ADDRESS.
            </p>

            <p className="rounded-xl bg-neutral-100 p-5 text-sm leading-6 text-neutral-700">
              ORDERS RETURNED OR DISPOSED OF DUE TO INCORRECT OR INCOMPLETE
              ADDRESSES ARE NOT ELIGIBLE FOR REFUNDS.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

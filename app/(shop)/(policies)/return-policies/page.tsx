export default function ReturnPolicies() {
  return (
    <>
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="space-y-10 font-bold uppercase tracking-wide text-neutral-900">
          {/* HEADER */}
          <div className="space-y-4 border-b pb-8">
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              REFUND POLICY
            </h1>

            <p className="max-w-3xl text-sm leading-7 text-neutral-600 sm:text-base">
              ALL PAYMENTS MADE FOR OUR PRODUCTS ARE NON-REFUNDABLE.
            </p>
          </div>

          {/* NO REFUND POLICY */}
          <section className="space-y-4">
            <h2 className="text-xl font-black">NO REFUND POLICY</h2>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              ALL PAYMENTS MADE FOR OUR PRODUCTS ARE FINAL AND NON-REFUNDABLE.
            </p>
          </section>

          {/* EXCEPTIONS */}
          <section className="space-y-5">
            <h2 className="text-xl font-black">EXCEPTIONS</h2>

            <div className="rounded-xl border-2 p-5">
              <p className="text-sm leading-7 text-neutral-700 sm:text-base">
                A REFUND OR EXCHANGE WILL ONLY BE ISSUED IF THE PRODUCT IS
                DAMAGED UPON ARRIVAL.
              </p>
            </div>

            <p className="text-sm leading-7 text-neutral-700 sm:text-base">
              IF YOUR PRODUCT ARRIVES DAMAGED, PLEASE:
            </p>

            <ul className="space-y-3 text-sm leading-6 text-neutral-700">
              <li>• SAVE ALL PACKAGING MATERIALS AND THE DAMAGED ITEM.</li>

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

          {/* FINAL NOTE */}
          <section className="rounded-xl bg-neutral-100 p-5">
            <p className="text-sm leading-6 text-neutral-700">
              REFUND OR EXCHANGE REQUESTS FOR DAMAGED PRODUCTS MUST BE REPORTED
              PROMPTLY AFTER DELIVERY. ALL REQUESTS ARE SUBJECT TO REVIEW AND
              APPROVAL.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}


const photos = [
  '/engagement-photos/website%20A%20copy.jpg',
  '/engagement-photos/Website%20B%20copy.jpg',
  '/engagement-photos/Website%20C%20copy.jpg',
  '/engagement-photos/Website%20D%20copy.jpg',
  '/engagement-photos/Website%20E%20copy.jpg',
  '/engagement-photos/Website%20F%20copy.jpg',
  '/engagement-photos/Website%20G%20copy.jpg',
  '/engagement-photos/Website%20h%20copy.jpg',
];

export default function EngagementGallery() {
  return (
    <section className="w-full bg-base px-6 sm:px-12 py-24 sm:py-32">
      <div className="max-w-4xl mx-auto flex flex-col items-center">

        <div className="text-center mb-14 sm:mb-20">
          <h2 className="font-serif text-4xl sm:text-6xl font-light tracking-tight text-primary">
            A Little Glimpse
            <br />
            <span className="italic">of Our Love</span>
          </h2>

          <p className="mt-5 text-sm sm:text-base font-light text-primary/60">
            Some moments, some memories, and the beginning of forever.
          </p>
        </div>

     <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
  {photos.map((photo, index) => (
    <img
      key={photo}
      src={photo}
      alt={`Maiza and Marc engagement photo ${index + 1}`}
      className="block w-full aspect-[3/4] object-cover"
      loading="lazy"
    />
  ))}
</div>

      </div>
    </section>
  );
}

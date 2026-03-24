export function MapView() {
  return (
    <div className="relative w-full h-[600px]">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2873.8234567890123!2d18.6647!3d44.5380!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x475c3e0e0e0e0e0e%3A0x0e0e0e0e0e0e0e0e!2s%C5%A0etali%C5%A1te%20Slana%20Banja%2C%20Tuzla!5e0!3m2!1sen!2sba!4v1234567890123!5m2!1sen!2sba"
        width="100%"
        height="600"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="rounded-t-lg"
        title="Šetalište Slana Banja, Tuzla (Pannonian Lakes)"
      />
    </div>
  );
}

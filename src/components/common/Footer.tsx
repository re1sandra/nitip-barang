import { Package, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
const Footer = () => {
  const links = {
    layanan: [
      { name: "Kirim Barang", href: "/kirim-barang" },
      { name: "Titip Beli", href: "/layanan/titip-beli" },
      { name: "Express Service", href: "/express-service" },
      { name: "Tracking", href: "/tracking" },
    ],
    mitra: [
      { name: "Jadi Traveler", href: "/jadi-traveler" },
      { name: "Jadi Mitra Pos", href: "/jadi-mitra-pos" },
      { name: "Panduan Mitra", href: "/panduan-mitra" },
      { name: "Bonus & Reward", href: "/bonus-reward" },
    ],
    perusahaan: [
      { name: "Tentang Kami", href: "/tentang-kami" },
      { name: "Karir", href: "/karir" },
      { name: "Blog", href: "/blog" },
      { name: "Press Kit", href: "/press-kit" },
    ],
    bantuan: [
      { name: "Pusat Bantuan", href: "/pusat-bantuan" },
      { name: "Syarat & Ketentuan", href: "/syarat-ketentuan" },
      { name: "Kebijakan Privasi", href: "/kebijakan-privasi" },
      { name: "Hubungi Kami", href: "/hubungi-kami" },
    ],
  };
  const socials = [
    { icon: Instagram, href: "#", name: "Instagram" },
    { icon: Facebook, href: "#", name: "Facebook" },
    { icon: Twitter, href: "#", name: "Twitter" },
  ];
  return (
    <footer className="bg-foreground text-background">
      <div className="container-custom section-padding pb-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Nitip<span className="text-primary">Barang</span>
              </span>
            </div>
            <p className="text-background/60 mb-6 max-w-xs">
              Platform pengiriman barang yang menghubungkan Anda dengan traveler terpercaya.
              Sekalian jalan, nitip barang.
            </p>
            <div className="space-y-2 text-sm text-background/60">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>hello@nitipbarang.id</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span>+62 812 3456 7890</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Jakarta, Indonesia</span>
              </div>
            </div>
          </div>
          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Layanan</h4>
            <ul className="space-y-2">
              {links.layanan.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-background/60 hover:text-background transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Mitra</h4>
            <ul className="space-y-2">
              {links.mitra.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-background/60 hover:text-background transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Perusahaan</h4>
            <ul className="space-y-2">
              {links.perusahaan.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-background/60 hover:text-background transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Bantuan</h4>
            <ul className="space-y-2">
              {links.bantuan.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-background/60 hover:text-background transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {/* Bottom */}
        <div className="pt-8 border-t border-background/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-background/60">
            © 2026 NitipBarang. Hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-4">
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-background/20 transition-colors"
                aria-label={social.name}
              >
                <social.icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
const fs = require("fs");
let c = fs.readFileSync("src/components/portal/Footer.tsx", "utf8");

const target = `              {/* Social Media */}
              <div className="mt-7 flex items-center gap-4">
               <a 
                  href="#"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:scale-110 hover:bg-[#F4C9B8] hover:text-[#1F416B] active:scale-95"
                >
                  {/* Instagram */}
                   <img
                      src="https://cdn.simpleicons.org/instagram/ffffff"
                      alt="Instagram"
                      className="h-5 w-5 object-contain"
                   />
                </a>

                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:scale-110 hover:bg-[#F4C9B8] hover:text-[#1F416B] active:scale-95"
                >
                  {/* Facebook */}
                    <img
                      src="https://cdn.simpleicons.org/facebook/ffffff"
                      alt="facebook"
                      className="h-5 w-5 object-contain"
                    />
                </a>
              </div>`;

const replacement = `              {/* Social Media */}
              <div className="mt-7 flex items-center gap-4">
                {socialMedia.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:scale-110 hover:bg-[#F4C9B8] hover:text-[#1F416B] active:scale-95"
                  >
                    <img src={\`https://cdn.simpleicons.org/\${social.icon}/ffffff\`} alt={social.platform} className="h-5 w-5 object-contain" />
                  </a>
                ))}
              </div>`;

if (c.includes(target)) {
  c = c.replace(target, replacement);
  fs.writeFileSync("src/components/portal/Footer.tsx", c, "utf8");
  console.log("Replaced successfully");
} else {
  console.log("Target not found");
}

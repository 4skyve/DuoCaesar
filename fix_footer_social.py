p = "src/components/portal/Footer.tsx"
f = open(p, "r", encoding="utf-8")
s = f.read()
f.close()

start = s.find("              {/* Social Media */}")
end = s.find("              </div>", start) + len("              </div>")
new_block = '              {/* Social Media */}\n              <div className="mt-7 flex items-center gap-4">\n                {socialMedia.map((social) => (\n                  <a\n                    key={social.id}\n                    href={social.url}\n                    target="_blank"\n                    rel="noopener noreferrer"\n                    aria-label={social.platform}\n                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:scale-110 hover:bg-[#F4C9B8] hover:text-[#1F416B] active:scale-95"\n                  >\n                    <img src={"https://cdn.simpleicons.org/" + social.icon + "/ffffff"} alt={social.platform} className="h-5 w-5 object-contain" />\n                  </a>\n                ))}\n              </div>'
s = s[:start] + new_block + s[end:]
f = open(p, "w", encoding="utf-8")
f.write(s)
f.close()
print("done")
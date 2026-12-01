p='src/app/[locale]/(pos)/cms/pengaturan-website/PengaturanWebsiteClient.tsx'
s=open(p,encoding='utf8').read()
needle='           <label className="text-xs font-semibold text-neutral-700 mb-1 block">Hak Cipta / Copyright (ID)</label>'
insert='''           <label className="text-xs font-semibold text-neutral-700 mb-1 block">Subjudul Footer</label>
           <input type="text" value={settings.footerSubtitle || ""} onChange={(e) => setSettings({ ...settings, footerSubtitle: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Quality Wholesale Snack Center" />
         </div>
         <div className="border-t pt-4">
           <h4 className="font-bold text-neutral-800 text-sm mb-3">Kontak Footer</h4>
           <div className="space-y-3">
             <input type="text" value={settings.contactAddress || ""} onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Alamat" />
             <input type="text" value={settings.contactPhone || ""} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Nomor telepon" />
             <input type="email" value={settings.contactEmail || ""} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Email" />
             <input type="text" value={settings.contactWhatsApp || ""} onChange={(e) => setSettings({ ...settings, contactWhatsApp: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="WhatsApp" />
           </div>
         </div>
         <div>
           <label className="text-xs font-semibold text-neutral-700 mb-1 block">Hak Cipta / Copyright (ID)</label>'''
s=s.replace(needle,insert,1)
open(p,'w',encoding='utf8').write(s)

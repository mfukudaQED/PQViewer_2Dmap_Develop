// SPDX-License-Identifier: MPL-2.0
// Move native settings into a shared visibility strip, preserving their listeners.
export function makeVisibilityStrip(tabs,rows){
 const doc=tabs.ownerDocument,strip=doc.createElement("div");
 strip.className="pqFramedVisibility";
 strip.setAttribute("role","group");strip.setAttribute("aria-label","Visibility");
 for(const labels of rows){
  const row=doc.createElement("div");row.className="pqFramedVisibilityRow";
  for(const label of labels){
   // Keep the actual checkbox focusable; CSS formats it as a switch.
   const toggle=label.querySelector('input[type="checkbox"]');
   const name=doc.createElement("span");name.textContent=label.textContent.trim();
   const visual=doc.createElement("span");visual.className="pqFramedToggle";visual.setAttribute("aria-hidden","true");
   label.replaceChildren(name,toggle,visual);row.append(label);
  }
  strip.append(row);
 }
 tabs.after(strip);
 return strip;
}

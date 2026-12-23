export const themes=[['Sunset',1],['Night',2],['Rain',4],['Dawn',6]]
export function availableTheme(value,level){
 return themes.find(([name,needed])=>name===value&&needed<=level)?.[0]||'Sunset'
}

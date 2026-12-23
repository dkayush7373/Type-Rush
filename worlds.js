// Track identifiers are stable for saves and shared rooms.
export const worlds=[
 ['sunset','Sunset Boulevard','Golden breeze',['#100a31','#422078','#e64286','#ff9d60'],'#ff3485','#faa6ce'],
 ['tokyo','Neon Tokyo','Neon showers',['#070822','#171362','#8023ad','#ff438a'],'#00ecfa','#ff46c3'],
 ['arctic','Arctic Rush','Aurora snow',['#081339','#094a6a','#17bdb5','#cef7ed'],'#7afff8','#d5faff'],
 ['desert','Desert Storm','Blowing sand',['#321355','#c24352','#ff8c36','#ffda7e'],'#ff813d','#ffe5aa'],
 ['midnight','Midnight Express','Thunderstorm',['#040726','#121b4b','#434280','#6789d8'],'#779aff','#d8deff'],
 ['sky','Sky Circuit','High clouds',['#1757c7','#499aed','#89dafa','#ffe6e7'],'#45cdff','#fdfbff'],
 ['volcano','Volcano Run','Drifting embers',['#110a24','#44183e','#bf1d37','#ff793f'],'#ff4420','#ffc04d'],
 ['mumbai','Mumbai Nights','Coastal mist',['#080b2b','#232768','#b63a68','#ffb665'],'#ffab38','#fed694']
].map(([id,name,place,sky,edge,light])=>({id,name,place,sky,edge,light}))
export const worldFor=id=>worlds.find(world=>world.id===id)||worlds[0]

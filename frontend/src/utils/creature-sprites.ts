/**
 * creature-sprites.ts — SVG pixel-art sprites inline para criaturas
 * Cada sprite es un SVG 32×32 dibujado en estilo pixel-art 8×8 coloreado.
 */

const sprites: Record<string, string> = {

    Beast: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- body -->
    <rect x="10" y="14" width="12" height="8" fill="#8B5E3C"/>
    <!-- head -->
    <rect x="12" y="8" width="8" height="8" fill="#8B5E3C"/>
    <!-- ears -->
    <rect x="10" y="6" width="4" height="4" fill="#6B3E26"/>
    <rect x="18" y="6" width="4" height="4" fill="#6B3E26"/>
    <!-- eyes -->
    <rect x="13" y="10" width="2" height="2" fill="#FFD700"/>
    <rect x="17" y="10" width="2" height="2" fill="#FFD700"/>
    <!-- nose -->
    <rect x="15" y="13" width="2" height="2" fill="#000"/>
    <!-- tail -->
    <rect x="22" y="16" width="4" height="2" fill="#8B5E3C"/>
    <rect x="24" y="14" width="2" height="2" fill="#8B5E3C"/>
    <!-- legs -->
    <rect x="11" y="22" width="3" height="4" fill="#6B3E26"/>
    <rect x="18" y="22" width="3" height="4" fill="#6B3E26"/>
    <!-- claws -->
    <rect x="11" y="26" width="2" height="2" fill="#F0F0F0"/>
    <rect x="13" y="26" width="2" height="2" fill="#F0F0F0"/>
    <rect x="18" y="26" width="2" height="2" fill="#F0F0F0"/>
    <rect x="20" y="26" width="2" height="2" fill="#F0F0F0"/>
  </svg>`,

    Dragon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- body -->
    <rect x="8" y="14" width="16" height="10" fill="#2E7D32"/>
    <!-- head -->
    <rect x="10" y="6" width="12" height="10" fill="#388E3C"/>
    <!-- snout -->
    <rect x="14" y="14" width="6" height="4" fill="#2E7D32"/>
    <!-- eyes -->
    <rect x="12" y="8" width="2" height="2" fill="#FFD700"/>
    <rect x="18" y="8" width="2" height="2" fill="#FFD700"/>
    <!-- pupils -->
    <rect x="12" y="9" width="1" height="1" fill="#000"/>
    <rect x="19" y="9" width="1" height="1" fill="#000"/>
    <!-- horns -->
    <rect x="11" y="4" width="2" height="4" fill="#1B5E20"/>
    <rect x="19" y="4" width="2" height="4" fill="#1B5E20"/>
    <!-- wings outline -->
    <rect x="2"  y="10" width="8" height="10" fill="#1B5E20"/>
    <rect x="22" y="10" width="8" height="10" fill="#1B5E20"/>
    <!-- wing detail -->
    <rect x="4"  y="12" width="4" height="6" fill="#388E3C"/>
    <rect x="24" y="12" width="4" height="6" fill="#388E3C"/>
    <!-- tail -->
    <rect x="22" y="22" width="6" height="2" fill="#2E7D32"/>
    <rect x="26" y="20" width="4" height="2" fill="#2E7D32"/>
    <!-- fire -->
    <rect x="14" y="18" width="2" height="4" fill="#FF6B00"/>
    <rect x="16" y="16" width="2" height="6" fill="#FFD700"/>
    <rect x="18" y="18" width="2" height="4" fill="#FF6B00"/>
  </svg>`,

    Elemental: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- core glow -->
    <rect x="10" y="10" width="12" height="12" fill="#7EC8E3"/>
    <!-- outer crystal arms -->
    <rect x="6"  y="12" width="4" height="4"  fill="#4FC3E0"/>
    <rect x="22" y="12" width="4" height="4"  fill="#4FC3E0"/>
    <rect x="12" y="4"  width="4" height="4"  fill="#4FC3E0"/>
    <rect x="12" y="24" width="4" height="4"  fill="#4FC3E0"/>
    <!-- diagonals -->
    <rect x="8"  y="8"  width="4" height="4"  fill="#B3D9EE"/>
    <rect x="20" y="8"  width="4" height="4"  fill="#B3D9EE"/>
    <rect x="8"  y="20" width="4" height="4"  fill="#B3D9EE"/>
    <rect x="20" y="20" width="4" height="4"  fill="#B3D9EE"/>
    <!-- inner bright core -->
    <rect x="13" y="13" width="6" height="6" fill="#FFFFFF"/>
    <!-- eye -->
    <rect x="14" y="14" width="4" height="4" fill="#FFD700"/>
    <rect x="15" y="15" width="2" height="2" fill="#000"/>
  </svg>`,

    Undead: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- robe -->
    <rect x="8" y="14" width="16" height="14" fill="#4A235A"/>
    <!-- head skull -->
    <rect x="10" y="4" width="12" height="12" fill="#E0E0E0"/>
    <!-- eye sockets -->
    <rect x="12" y="7" width="3" height="3" fill="#000"/>
    <rect x="17" y="7" width="3" height="3" fill="#000"/>
    <!-- eye glow -->
    <rect x="13" y="8" width="2" height="2" fill="#B07EE3"/>
    <rect x="18" y="8" width="2" height="2" fill="#B07EE3"/>
    <!-- nose cavity -->
    <rect x="15" y="11" width="2" height="2" fill="#555"/>
    <!-- teeth -->
    <rect x="12" y="14" width="2" height="2" fill="#E0E0E0"/>
    <rect x="15" y="14" width="2" height="2" fill="#E0E0E0"/>
    <rect x="18" y="14" width="2" height="2" fill="#E0E0E0"/>
    <!-- arms/bones -->
    <rect x="4"  y="16" width="6" height="2" fill="#E0E0E0"/>
    <rect x="22" y="16" width="6" height="2" fill="#E0E0E0"/>
    <rect x="4"  y="20" width="6" height="2" fill="#E0E0E0"/>
    <rect x="22" y="20" width="6" height="2" fill="#E0E0E0"/>
    <!-- purple aura dots -->
    <rect x="6"  y="10" width="2" height="2" fill="#B07EE3"/>
    <rect x="24" y="10" width="2" height="2" fill="#B07EE3"/>
    <rect x="10" y="2"  width="2" height="2" fill="#B07EE3"/>
    <rect x="20" y="2"  width="2" height="2" fill="#B07EE3"/>
  </svg>`,

    Fiend: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- body -->
    <rect x="9" y="14" width="14" height="12" fill="#B71C1C"/>
    <!-- head -->
    <rect x="10" y="5" width="12" height="11" fill="#C62828"/>
    <!-- horns -->
    <rect x="10" y="2" width="2" height="6" fill="#8B0000"/>
    <rect x="8"  y="2" width="2" height="4" fill="#8B0000"/>
    <rect x="20" y="2" width="2" height="6" fill="#8B0000"/>
    <rect x="22" y="2" width="2" height="4" fill="#8B0000"/>
    <!-- eyes -->
    <rect x="12" y="8" width="3" height="3" fill="#FFD700"/>
    <rect x="17" y="8" width="3" height="3" fill="#FFD700"/>
    <!-- pupils -->
    <rect x="13" y="9" width="1" height="2" fill="#000"/>
    <rect x="18" y="9" width="1" height="2" fill="#000"/>
    <!-- mouth/teeth -->
    <rect x="12" y="13" width="2" height="2" fill="#F0F0F0"/>
    <rect x="15" y="13" width="2" height="2" fill="#F0F0F0"/>
    <rect x="18" y="13" width="2" height="2" fill="#F0F0F0"/>
    <!-- wings -->
    <rect x="2"  y="12" width="8" height="8" fill="#8B0000"/>
    <rect x="22" y="12" width="8" height="8" fill="#8B0000"/>
    <!-- wing claws -->
    <rect x="2"  y="20" width="2" height="4" fill="#B71C1C"/>
    <rect x="6"  y="20" width="2" height="4" fill="#B71C1C"/>
    <rect x="22" y="20" width="2" height="4" fill="#B71C1C"/>
    <rect x="26" y="20" width="2" height="4" fill="#B71C1C"/>
  </svg>`,

    Humanoid: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- legs -->
    <rect x="11" y="23" width="4" height="7" fill="#3949AB"/>
    <rect x="17" y="23" width="4" height="7" fill="#3949AB"/>
    <!-- boots -->
    <rect x="10" y="28" width="5" height="2" fill="#1A237E"/>
    <rect x="17" y="28" width="5" height="2" fill="#1A237E"/>
    <!-- torso / armor -->
    <rect x="9"  y="14" width="14" height="10" fill="#5C6BC0"/>
    <!-- belt -->
    <rect x="9"  y="22" width="14" height="2" fill="#FFD700"/>
    <!-- arms -->
    <rect x="4"  y="15" width="5" height="8" fill="#5C6BC0"/>
    <rect x="23" y="15" width="5" height="8" fill="#5C6BC0"/>
    <!-- gauntlets -->
    <rect x="4"  y="22" width="5" height="3" fill="#3949AB"/>
    <rect x="23" y="22" width="5" height="3" fill="#3949AB"/>
    <!-- armor detail -->
    <rect x="13" y="15" width="6" height="2" fill="#9FA8DA"/>
    <!-- head -->
    <rect x="11" y="6" width="10" height="9" fill="#FFCC80"/>
    <!-- hair -->
    <rect x="11" y="4" width="10" height="4" fill="#4E342E"/>
    <!-- eyes -->
    <rect x="13" y="9" width="2" height="2" fill="#1A237E"/>
    <rect x="17" y="9" width="2" height="2" fill="#1A237E"/>
    <!-- sword -->
    <rect x="28" y="4"  width="2" height="18" fill="#B0BEC5"/>
    <rect x="26" y="12" width="6" height="2"  fill="#FFD700"/>
    <rect x="28" y="2"  width="2" height="4"  fill="#E0E0E0"/>
  </svg>`,

    Machine: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <!-- body chassis -->
    <rect x="8"  y="13" width="16" height="14" fill="#546E7A"/>
    <!-- chassis detail -->
    <rect x="10" y="15" width="12" height="2"  fill="#78909C"/>
    <rect x="10" y="20" width="12" height="2"  fill="#78909C"/>
    <!-- head unit -->
    <rect x="9"  y="5"  width="14" height="10" fill="#607D8B"/>
    <!-- visor -->
    <rect x="10" y="7"  width="12" height="4"  fill="#000"/>
    <!-- visor glow -->
    <rect x="11" y="8"  width="10" height="2"  fill="#00E5FF"/>
    <!-- antenna -->
    <rect x="15" y="2"  width="2"  height="4"  fill="#607D8B"/>
    <rect x="14" y="2"  width="4"  height="2"  fill="#78909C"/>
    <!-- indicator lights -->
    <rect x="11" y="12" width="2" height="2" fill="#FF1744"/>
    <rect x="14" y="12" width="2" height="2" fill="#FFD700"/>
    <rect x="17" y="12" width="2" height="2" fill="#00E676"/>
    <!-- arms -->
    <rect x="2"  y="14" width="6" height="4" fill="#546E7A"/>
    <rect x="24" y="14" width="6" height="4" fill="#546E7A"/>
    <!-- claw left -->
    <rect x="2"  y="18" width="2" height="4" fill="#78909C"/>
    <rect x="4"  y="20" width="4" height="2" fill="#78909C"/>
    <!-- claw right -->
    <rect x="28" y="18" width="2" height="4" fill="#78909C"/>
    <rect x="24" y="20" width="4" height="2" fill="#78909C"/>
    <!-- legs/treads -->
    <rect x="8"  y="27" width="16" height="3" fill="#37474F"/>
    <rect x="6"  y="27" width="20" height="2" fill="#455A64"/>
    <!-- tread detail -->
    <rect x="6"  y="27" width="2" height="2" fill="#546E7A"/>
    <rect x="10" y="27" width="2" height="2" fill="#546E7A"/>
    <rect x="14" y="27" width="2" height="2" fill="#546E7A"/>
    <rect x="18" y="27" width="2" height="2" fill="#546E7A"/>
    <rect x="22" y="27" width="2" height="2" fill="#546E7A"/>
  </svg>`,

};

/** Returns an inline SVG sprite for a creature type, or a generic crystal ✦ if not found */
export function getCreatureSprite(type: string): string {
    return sprites[type] ?? sprites['Elemental'];
}

/** Returns a data-URI safe version for use in CSS (url(...)) */
export function getCreatureSpriteDataUri(type: string): string {
    const svg = getCreatureSprite(type);
    const encoded = encodeURIComponent(svg.trim());
    return `url("data:image/svg+xml,${encoded}")`;
}

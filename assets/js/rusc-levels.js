/* Endreça el rusc · the seven levels, one per room of the house.
   Made by tools/levels.mjs, which solved every board: don't edit by hand.
   room is a key of RuscObjects.ROOMS, at the cells of the honeycomb in
   doubled coordinates, and each board's cells what each cell holds
   ("a" is the room's first thing, "." an empty slot). par is the fewest
   moves that tidy the board. */
(function (root, levels) {
  if (typeof module === "object" && module.exports) module.exports = levels;
  else root.RuscLevels = levels;
})(typeof globalThis !== "undefined" ? globalThis : this, [
  {
    room: "roba",
    shape: "calaixera",
    at: [[0,0],[2,0],[4,0],[1,1],[3,1],[5,1]],
    boards: [
      { cells: ["be.",".db","cdd",".ee","bac","aac"], par: 7 },
      { cells: ["aea","dda","eec","..d",".bb","ccb"], par: 7 },
      { cells: ["beb","ba.","edc","e..","aca","dcd"], par: 8 },
    ],
  },
  {
    room: "complements",
    shape: "barret",
    at: [[2,0],[4,0],[1,1],[3,1],[5,1],[0,2],[6,2]],
    boards: [
      { cells: ["faf","a.a","edb","bcc","cee","dd.","bf."], par: 10 },
      { cells: ["ede","aca","fbe","bfa","fc.","dbd",".c."], par: 10 },
      { cells: ["ff.",".fa",".cb","ada","eeb","bcc","dde"], par: 10 },
    ],
  },
  {
    room: "bany",
    shape: "mirall",
    at: [[1,0],[3,0],[4,1],[3,2],[1,2],[0,1]],
    boards: [
      { cells: ["cee","bbd",".dc","bca","a.a","d.e"], par: 11 },
      { cells: ["ccd","a.b","ebe","ead","a.c",".db"], par: 12 },
      { cells: ["adc","b.c","cab","bd.","eed",".ae"], par: 12 },
    ],
  },
  {
    room: "cuina",
    shape: "paella",
    at: [[1,0],[3,0],[4,1],[3,2],[1,2],[0,1],[6,1]],
    boards: [
      { cells: ["bde","cee",".aa","dff","afc","c.d","bb."], par: 14 },
      { cells: [".aa","d.b","fbf","dfe","bec",".ca","dce"], par: 14 },
      { cells: ["cef","e.d","bd.","dba","fcc","feb","a.a"], par: 14 },
    ],
  },
  {
    room: "documents",
    shape: "llibre",
    at: [[0,0],[6,0],[1,1],[3,1],[5,1],[2,2],[4,2]],
    boards: [
      { cells: ["ffc","dab","d.b","dcf","eba","e.e","c.a"], par: 16 },
      { cells: ["eba","cdc","dbd","fa.","abf","eef","..c"], par: 16 },
      { cells: ["ca.","cfe","ecb","d.e","ffd","adb","ab."], par: 15 },
    ],
  },
  {
    room: "personals",
    shape: "cor",
    at: [[1,0],[5,0],[0,1],[2,1],[4,1],[6,1],[3,2]],
    boards: [
      { cells: ["bdf","fcd","cad","eca",".bb","a.e","fe."], par: 18 },
      { cells: ["fac","cac","fda","e.d",".be","dfe","b.b"], par: 17 },
      { cells: ["cbf","dfa","ef.","dc.","dea","eb.","bca"], par: 17 },
    ],
  },
  {
    room: "decoracio",
    shape: "flor",
    at: [[2,1],[1,0],[3,0],[0,1],[4,1],[1,2],[3,2],[2,3]],
    boards: [
      { cells: ["af.","dbf","deb","ega","cbg","gea","..c","dcf"], par: 19 },
      { cells: ["abd","fe.","c.g","aec","gfb","gca","f.d","ebd"], par: 19 },
      { cells: ["fab","f..","cge","bdc","gcb","ade",".fd","gae"], par: 19 },
    ],
  },
]);

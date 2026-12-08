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
      { cells: ["eab","add","bbe","fe.","cdc",".f.","acf"], par: 13 },
      { cells: ["eab","fcd","cbe","abf","fdc","..e","a.d"], par: 14 },
      { cells: ["fcf","aef","..c","ea.","dbb","dcd","abe"], par: 13 },
    ],
  },
  {
    room: "bany",
    shape: "mirall",
    at: [[1,0],[3,0],[4,1],[3,2],[1,2],[0,1]],
    boards: [
      { cells: [".eb","ee.","ac.","dcb","cba","dda"], par: 13 },
      { cells: ["c.d",".bc","ea.","dee","bdb","aca"], par: 13 },
      { cells: ["c.d","ae.","bcc","e.b","add","bae"], par: 14 },
    ],
  },
  {
    room: "cuina",
    shape: "paella",
    at: [[1,0],[3,0],[4,1],[3,2],[1,2],[0,1],[6,1]],
    boards: [
      { cells: ["aab",".af","c.f","ecd","e.f","ceb","dbd"], par: 15 },
      { cells: ["cba","d.a","cd.","efd","bf.","eeb","caf"], par: 16 },
      { cells: ["b.e","add","fbc",".fa","bec","e.d","fca"], par: 16 },
    ],
  },
  {
    room: "documents",
    shape: "llibre",
    at: [[0,0],[6,0],[1,1],[3,1],[5,1],[2,2],[4,2]],
    boards: [
      { cells: ["ffc","dab","d.b","dcf","eba","e.e","c.a"], par: 16 },
      { cells: ["eba","cdc","dbd","fa.","abf","eef","..c"], par: 16 },
      { cells: ["aea","bae","fbb","ced","..c",".fc","dfd"], par: 17 },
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

/* Snake Mania canonical site statistics and venom-confidence vocabulary.
   This dated snapshot is the fallback when the live database is unavailable.
   Live counts replace it when PostgREST confirms them. */
(function(root){
  'use strict';
  var STATS = Object.freeze({
    asOf: '2026-12-23',
    checklistSpecies: 4252,
    checklistFamilies: 33,
    checklistGenera: 551,
    profiledSpecies: 326,
    profiledFamilies: 18,
    profiledGenera: 107,
    profiledChecklistSpecies: 319,
    legacySpecies: 7,
    checklistOnlySpecies: 3933,
    venomous: 1810,
    nonVenomous: 2143,
    venomUnknown: 299,
    verifiedVenom: 319,
    speciesLevelSourcedVenom: 374,
    familyInferredVenom: 1469,
    genusInferredVenom: 1791,
    inferredVenom: 3260,
    checklistWithPhoto: 3223,
    checklistWithoutPhoto: 1029,
    allRowsWithPhoto: 3230,
    allRowsSpecies: 4259,
    profiledWithImage: 324,
    profiledPhotographs: 314,
    profiledIllustrations: 10,
    checklistNamed: 3875,
    checklistUnnamed: 377,
    checklistConservation: 3488,
    checklistNoConservation: 764,
    checklistRecordedCountrySpecies: 4245,
    checklistNoRecordedCountry: 7,
    recordedCountries: 187,
    speciesCountryLinks: 10712,
    checklistOnlyNamed: 3556,
    checklistOnlyRecordedCountry: 3926,
    checklistOnlyConservation: 3169,
    bangladeshProfiled: 34,
    bangladeshChecklistRecorded: 88,
    bangladeshConfirmedFauna: 89
  });
  var SPECIES_LEVEL_SOURCED = Object.freeze([
    'pseudaspis-cana','brachyophis-revoili','homoroselaps-lacteus',
    'macrelaps-microlepidotus','micrelaps-muelleri','psammodynastes-pulverulentus'
  ]);
  var LEGACY_SLUGS = Object.freeze([
    'gray-rat-snake','milos-viper','tawny-cat-snake','red-banded-snake',
    'malayan-wolf-snake','black-tiger-snake','stimsons-python'
  ]);
  var STAR_CAPTION = 'Editorial severity guide, not a venom-potency score.';
  function slugOf(s){ return s && (s.slug || s.id) || ''; }
  function isLegacy(s){ return !!(s && (s.isLegacy || LEGACY_SLUGS.indexOf(slugOf(s)) >= 0)); }
  function isProfiled(s){
    if(!s) return false;
    if(s.isProfiled) return true;
    return !!(s.note && s.habitat);
  }
  function confidence(s){
    if(!s || s.rating === null || s.rating === undefined || s.rating === '') {
      return {kind:'unknown', label:'Unknown', detail:'Venom status unverified'};
    }
    if(s.venomBasis === 'species_sourced' || SPECIES_LEVEL_SOURCED.indexOf(slugOf(s)) >= 0) {
      return {kind:'species', label:'Species-level sourced', detail:'Rating sourced for this species'};
    }
    if(s.venomBasis === 'family_inferred') {
      return {kind:'inferred', label:'Inferred from family', detail:'Not verified for this species'};
    }
    if(s.venomBasis === 'genus_inferred') {
      return {kind:'inferred', label:'Inferred from genus', detail:'Not verified for this species'};
    }
    if(isProfiled(s) || s.profiled) {
      return {kind:'verified', label:'Verified', detail:'Fully profiled editorial rating'};
    }
    return {kind:'unknown', label:'Unknown', detail:'Venom status unverified'};
  }
  function statusLabel(s){
    var c = confidence(s);
    if(c.kind === 'unknown') return 'Venom status unverified';
    if(s.rating === 0) return c.kind === 'inferred' ? 'Likely non-venomous' : 'Non-venomous';
    if(s.rating >= 1 && s.rating <= 2) return c.kind === 'inferred' ? 'Likely mildly venomous' : 'Mildly venomous';
    return c.kind === 'inferred' ? 'Likely venomous' : 'Venomous';
  }
  root.SnakeManiaStats = Object.freeze({
    stats: STATS,
    speciesLevelSourced: SPECIES_LEVEL_SOURCED,
    legacySlugs: LEGACY_SLUGS,
    starCaption: STAR_CAPTION,
    isLegacy: isLegacy,
    isProfiled: isProfiled,
    confidence: confidence,
    statusLabel: statusLabel
  });
})(typeof window !== 'undefined' ? window : globalThis);

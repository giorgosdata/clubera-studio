import { ASSOCIATIONS_ALL } from './associations';
import { COMPETITIONS_ALL } from './competitions';
import { COUNTRIES } from './data';

export function getStaticCounts() {
  const totalCountries = COUNTRIES.length; // 211
  const totalFederations = COUNTRIES.length; // one per country
  const totalAssociations = Object.values(ASSOCIATIONS_ALL).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const totalCompetitions = Object.values(COMPETITIONS_ALL).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  return { totalCountries, totalFederations, totalAssociations, totalCompetitions };
}

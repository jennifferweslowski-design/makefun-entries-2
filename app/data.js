// United States national statistics, 2015-2024.
// Every figure is labelled with its year and source on the page.
// Sources: U.S. Census Bureau (population), Bureau of Economic Analysis
// (GDP), Bureau of Labor Statistics (unemployment, prices, income).
// Figures are rounded for display; see the Sources page for detail.

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

export const POPULATION = {
  // Census Bureau July 1 resident population estimates, millions.
  2015: 321.4, 2016: 323.1, 2017: 325.1, 2018: 327.2, 2019: 328.2,
  2020: 331.5, 2021: 332.0, 2022: 333.3, 2023: 335.8, 2024: 340.1,
};

export const GDP = {
  // BEA nominal gross domestic product, trillions of dollars.
  2015: 18.24, 2016: 18.75, 2017: 19.54, 2018: 20.53, 2019: 21.44,
  2020: 21.32, 2021: 23.32, 2022: 25.47, 2023: 27.36, 2024: 29.72,
};

export const UNEMPLOYMENT = {
  // BLS annual average unemployment rate, percent of labour force.
  2015: 5.3, 2016: 4.9, 2017: 4.4, 2018: 3.9, 2019: 3.7,
  2020: 8.1, 2021: 5.4, 2022: 3.6, 2023: 3.6, 2024: 4.0,
};

export const INFLATION = {
  // BLS CPI-U, 12-month average annual change, percent.
  2015: 0.1, 2016: 1.3, 2017: 2.1, 2018: 2.4, 2019: 1.8,
  2020: 1.2, 2021: 4.7, 2022: 8.0, 2023: 4.1, 2024: 2.9,
};

export const MEDIAN_INCOME = {
  // Census Bureau median household income, dollars.
  2015: 56516, 2016: 59039, 2017: 61372, 2018: 63179, 2019: 68703,
  2020: 67521, 2021: 70784, 2022: 74580, 2023: 80610, 2024: 81910,
};

// Age structure, 2024, share of population. Census Bureau estimates.
export const AGE_GROUPS = [
  { label: 'Under 18', share: 21.7 },
  { label: '18 to 34', share: 23.2 },
  { label: '35 to 54', share: 25.4 },
  { label: '55 to 64', share: 12.7 },
  { label: '65 and over', share: 17.0 },
];

// GDP by broad sector, 2024, share of value added. BEA.
export const GDP_SECTORS = [
  { label: 'Private services', share: 71.0 },
  { label: 'Goods producing', share: 17.5 },
  { label: 'Government', share: 11.5 },
];

// Largest states, 2024. Population: Census Bureau July 1 estimates.
// GDP: BEA current-dollar GDP by state. Unemployment: BLS annual average.
export const STATES = [
  { name: 'California', abbr: 'CA', pop: 39.4, gdp: 4.10, unemp: 5.4 },
  { name: 'Texas', abbr: 'TX', pop: 31.3, gdp: 2.70, unemp: 4.1 },
  { name: 'Florida', abbr: 'FL', pop: 23.0, gdp: 1.60, unemp: 3.3 },
  { name: 'New York', abbr: 'NY', pop: 19.9, gdp: 2.30, unemp: 4.3 },
  { name: 'Pennsylvania', abbr: 'PA', pop: 13.1, gdp: 1.00, unemp: 3.4 },
  { name: 'Illinois', abbr: 'IL', pop: 12.7, gdp: 1.10, unemp: 4.8 },
  { name: 'Ohio', abbr: 'OH', pop: 11.8, gdp: 0.87, unemp: 4.2 },
  { name: 'Georgia', abbr: 'GA', pop: 11.1, gdp: 0.88, unemp: 3.5 },
  { name: 'North Carolina', abbr: 'NC', pop: 10.8, gdp: 0.82, unemp: 3.6 },
  { name: 'Michigan', abbr: 'MI', pop: 10.1, gdp: 0.66, unemp: 4.5 },
];

export const SOURCES = [
  {
    name: 'U.S. Census Bureau',
    what: 'Population estimates, age structure, median household income',
    note: 'July 1 resident population estimates; 2024 figures are the vintage-2024 release.',
  },
  {
    name: 'Bureau of Economic Analysis',
    what: 'Gross domestic product, GDP by state and by sector',
    note: 'Current-dollar GDP; state GDP for 2024 is the BEA annual release.',
  },
  {
    name: 'Bureau of Labor Statistics',
    what: 'Unemployment rate, Consumer Price Index',
    note: 'Annual averages from the Current Population Survey and the CPI-U.',
  },
];

export function headline(year) {
  return {
    year,
    population: POPULATION[year],
    gdp: GDP[year],
    unemployment: UNEMPLOYMENT[year],
    inflation: INFLATION[year],
    income: MEDIAN_INCOME[year],
  };
}

export function series(table) {
  return YEARS.map((y) => ({ year: y, value: table[y] }));
}

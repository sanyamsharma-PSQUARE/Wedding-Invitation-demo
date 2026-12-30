/* the one ornament on the card: a gold rule with a diamond */
export default function Rule({ rv, cv }) {
  return <svg className="rule" viewBox="0 0 200 20" aria-hidden="true" data-rv={rv} data-cv={cv}><use href="#rule" /></svg>;
}

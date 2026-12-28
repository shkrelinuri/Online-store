const CLOTHES = [['XS', '34', '80 to 84', '62 to 66'], ['S', '36', '85 to 89', '67 to 71'], ['M', '38 to 40', '90 to 96', '72 to 78'], ['L', '42', '97 to 103', '79 to 85'], ['XL', '44', '104 to 111', '86 to 94']]
const SHOES = [['39', '24.5'], ['40', '25.3'], ['41', '26'], ['42', '26.7'], ['43', '27.3'], ['44', '28'], ['45', '28.7']]

const Rows = ({ caption, head, rows }) => (
  <div className="table"><table>
    <caption>{caption}</caption>
    <thead><tr>{head.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
    <tbody>{rows.map(([size, ...rest]) => <tr key={size}><th scope="row">{size}</th>{rest.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
  </table></div>
)

export function SizeGuide({ shoes, all }) {
  return (
    <>
      {(!shoes || all) && <><Rows caption="Measure over your underwear, in centimeters. Between two sizes, take the larger one." head={['Size', 'EU', 'Chest', 'Waist']} rows={CLOTHES} /><p>Trousers use the waist in inches: 26 is 66 cm, 30 is 76 cm, 34 is 86 cm. Belts use the waist in centimeters.</p></>}
      {(shoes || all) && <Rows caption="Stand on paper, mark your heel and your longest toe, and measure between them." head={['Shoe size, EU', 'Foot, cm']} rows={SHOES} />}
    </>
  )
}

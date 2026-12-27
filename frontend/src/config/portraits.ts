/**
 * Framing of each portrait, so every face sits at the same size and height whatever the original photo looks like:
 * image width, height, left and top as percentages of a square frame. A photo that is not listed (a new person added in
 * /admin) is simply centred and cropped to fit.
 */
export const PORTRAIT_FRAMES: Record<string, readonly [width: number, height: number, left: number, top: number]> = {
  "/images/people/adam-hasanov.jpg": [104.2, 104.2, -1.0, -4.2],
  "/images/people/asim-azizov.png": [108.7, 108.7, -6.5, 0.0],
  "/images/people/elgun-zalzade.jpg": [102.0, 126.1, 0.0, 0.0],
  "/images/people/elvin-abbasov-v2.png": [138.9, 138.9, -15.3, 0.0],
  "/images/people/emil-alishov.jpg": [178.6, 178.6, -28.6, -25.0],
  "/images/people/huseyn-mammadov.png": [161.3, 161.3, 0.0, -22.6],
  "/images/people/khadija-ahmadova.jpg": [122.0, 122.0, -17.1, -1.2],
  "/images/people/mahammad-hasanov.png": [151.5, 151.5, -25.8, -13.6],
  "/images/people/malik-mammadli-v2.png": [151.5, 151.5, -18.2, -13.6],
  "/images/people/mehemmed-rza-cahangirov.jpg": [151.5, 151.5, -27.3, -10.6],
  "/images/people/mehin-mesediyeva.jpg": [119.0, 119.0, -14.3, -11.9],
  "/images/people/nuray-muradli.jpg": [151.6, 100.0, -21.2, -0.0],
  "/images/people/orkhan-shirinov.png": [192.3, 192.3, -53.8, -46.2],
  "/images/people/tural-asgarov.png": [135.1, 135.1, -17.6, -6.8],
  "/images/people/turqan-ciragzade.jpg": [125.0, 125.0, -16.3, -2.5],
};

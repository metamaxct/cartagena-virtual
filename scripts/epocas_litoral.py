"""Anclas interpretativas del litoral. Véase docs/litoral-epocas.md."""
from math import cos, radians
from catastro import utm_to_wgs84

# Fig. 3, Cerezo-Andreo. Posiciones aproximadas en el recorte de trabajo.
def local(u, v):
    e = 677600 + (u - 350) * 1200 / 503
    n = 4163800 - (v - 298) * 1400 / 586
    lat, lon = utm_to_wgs84(e, n)
    return [round((lon + .985) * 111320 * cos(radians(37.6)), 1), round((37.6-lat)*110574, 1)]

# Límites geográficos generalizados. Los últimos segmentos cierran el área
# de cálculo al sur de la bocana, sin definir una barrera de navegación.
oeste = [(456,1140),(401,1100),(330,1080),(316,1050),(331,978),
         (382,893),(383,850),(339,813),(353,770),(300,680)]
este = [(920,891),(870,927),(835,990),(807,1108),(766,1140)]
ensenada = [(160,690),(65,682),(24,630),(27,560),(79,480),(109,373),
            (168,258),(201,231),(244,249),(337,334)]
santa = [(656,549),(708,510),(750,463),(786,458),(832,512),
         (913,551),(959,600),(985,650),(1052,677),(1042,772),(989,836)]
# Dividir el estero en un anillo independiente. El fondo inundable se
# representa como humedal, no como una profundidad marítima conocida.
estero = [(345,329),(370,300),(398,285),(477,298),(459,275),(482,239),
          (554,226),(632,229),(721,225),(726,275),(779,247),(766,162),
          (638,177),(422,178),(362,170),(269,137),(279,226),(337,313)]
antigua = ensenada + [(344,319),(361,333),(353,366),(350,415),(399,432),
        (439,501),(468,555),(510,563),(581,558),(630,547)] + santa
medieval = [(161,687),(123,539),(174,481),(220,310),(255,316),(330,354),
          (350,352),(333,426),(373,470),(358,512),(412,543),(480,560),
          (550,564),(630,550)] + santa[:8] + [(921,649),(959,720),(1018,793),(995,838)]
# El muelle y los diques ya existen en el corte portuario. Sin pantalanes deportivos.
industrial = [(163,685),(124,540),(173,468),(238,449),(283,613),(409,592),
              (420,617),(807,601),(807,540),(850,545),(922,594),(895,635),
              (909,718),(983,705),(989,806),(953,848)]

def coast_data():
    rings = dict(antigua=oeste+antigua+este, medieval=oeste+medieval+este,
                 industrial=oeste+industrial+este, estero=estero,
                 marisma=[(323,247),(362,213),(455,204),(566,190),(705,183),
                          (747,215),(549,222),(436,254),(372,309)])
    return {key:[local(*p) for p in points] for key,points in rings.items()}

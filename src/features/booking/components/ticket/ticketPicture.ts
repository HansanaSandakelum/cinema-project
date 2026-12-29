interface TicketPicture {
  title: string;
  lines: string[];
  /** Drawn over the code when tickets are not real. */
  mark: string | undefined;
  code: SVGSVGElement;
}

const WIDTH = 1080;
const HEIGHT = 1560;
const CODE = 760;
const LEFT = (WIDTH - CODE) / 2;

const themeColour = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

async function toImage(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const image = new Image();
  const text = new XMLSerializer().serializeToString(svg);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  await image.decode();
  return image;
}

/** The ticket as a picture, so that it can be shown at the door without a connection. */
export async function drawTicket({ title, lines, mark, code }: TicketPicture): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas');
  const font = (size: number, weight: number) =>
    `${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`;

  context.fillStyle = themeColour('page');
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = themeColour('text');
  context.textAlign = 'center';
  context.font = font(76, 500);
  context.fillText(title, WIDTH / 2, 150, WIDTH - 120);
  context.fillRect(LEFT, 230, CODE, CODE);
  context.drawImage(await toImage(code), LEFT + 40, 270, CODE - 80, CODE - 80);

  lines.forEach((line, index) => {
    context.font = font(index === 0 ? 60 : 42, index === 0 ? 600 : 400);
    context.fillText(line, WIDTH / 2, 1085 + index * 72, WIDTH - 120);
  });
  if (mark) {
    context.fillStyle = themeColour('highlight');
    context.fillRect(0, HEIGHT - 96, WIDTH, 96);
    context.fillStyle = themeColour('ink');
    context.font = font(48, 700);
    context.fillText(mark, WIDTH / 2, HEIGHT - 31);
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No picture'))), 'image/png'),
  );
}

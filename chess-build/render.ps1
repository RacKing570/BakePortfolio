# Run from the portfolio root after rebuilding chess-windows.zip.
$ErrorActionPreference='Stop'
$tmp=Join-Path $env:TEMP ('ChessPreview'+[guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null
tar -xf chess-windows.zip -C $tmp Chess/app/chess.jar
$src=[IO.File]::ReadAllText((Resolve-Path ../chess/src/ChessWindow.java))
$src=$src.Substring(0,$src.IndexOf('window.pack();')).Replace('JFrame window = new JFrame("Chess");','JPanel window = new JPanel(new BorderLayout());').Replace('window.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);','')
$src+=@"
window.setSize(window.getPreferredSize());
window.doLayout();
header.doLayout();
System.out.println(view.getBounds()+" "+restart.getBounds()+" "+view.status.getBounds());
int w=1240,h=1388+4*86+2*140;
for(Piece[] col:view.board.getState()) Arrays.fill(col,null);
view.status.setText("");
var image=new java.awt.image.BufferedImage(w,h,2);
var g=image.createGraphics();
g.scale(2,2);
g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING,RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
window.printAll(g);
int row=694;
for(String msg:new String[]{"White to move","Black to move","Checkmate. White wins.","Checkmate. Black wins."}){
view.status.setText(msg);
header.doLayout();
g.translate(0,row);
header.printAll(g);
g.translate(0,-row);
row+=43;
}
g.setFont(new Font("Segoe UI Symbol",Font.PLAIN,52));
for(int side=0;side<2;side++){
g.setColor(side==0?IVORY:BLUE);
for(int i=0;i<6;i++) centered(g,Character.toString(0x2654+side*6+i),35+i*70,row+side*70+35);
}
g.dispose();
try { javax.imageio.ImageIO.write(image,"png",new java.io.File("images/chess-sprites.png")); } catch(Exception ex){throw new RuntimeException(ex);}
System.out.println(w+" x "+h);
});}}
"@
[IO.File]::WriteAllText("$tmp/ChessWindow.java",$src)
$jdk=if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin' } else { "$HOME\.jdks\openjdk-27.0.1.1\bin" }
& "$jdk/javac.exe" -cp "$tmp/Chess/app/chess.jar" "$tmp/ChessWindow.java"
if($LASTEXITCODE){throw 'Chess renderer compilation failed'}
& "$jdk/java.exe" '-Djava.awt.headless=true' -cp "$tmp;$tmp/Chess/app/chess.jar" ChessWindow
if($LASTEXITCODE){throw 'Chess sprite rendering failed'}
Get-Item images/chess-sprites.png | Select-Object Length

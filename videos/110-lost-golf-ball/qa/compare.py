from pathlib import Path
import cv2, numpy as np
p=Path(__file__).resolve().parent
frames=[45,302,549,744,930,1054,1256,1372]
rows=[]
for f in [p/'original/final.mp4',p.parent/'out/final.mp4']:
 v=cv2.VideoCapture(str(f))
 a=[]
 for i in range(max(frames)+1):
  v.grab()
  if i in frames:a.append(cv2.resize(v.retrieve()[1],(234,416),interpolation=cv2.INTER_AREA))
 v.release()
 rows.append(a)
sheet=np.full((1958,1056,3),(48,30,12),np.uint8)
cv2.putText(sheet,'FACTWIST     /     THE LOST GOLF BALL',(36,51),cv2.FONT_HERSHEY_DUPLEX,1.09,(242,249,252),2,cv2.LINE_AA)
for i in range(4):
 y=92+464*i
 cv2.putText(sheet,['FIRST CUT','REBUILD'][i%2],(38,y+4),cv2.FONT_HERSHEY_DUPLEX,.67,[(177,164,155),(68,202,255)][i%2],1,cv2.LINE_AA)
 for j in range(4):
  x=38+248*j
  sheet[y+15:y+431,x:x+234]=rows[i%2][(i//2)*4+j]
cv2.imwrite(str(p.parent/'out/before-after.jpg'),sheet,[cv2.IMWRITE_JPEG_QUALITY,94])

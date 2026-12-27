# denoise light maps with the filter that ships with Blender: oidn.py in.npy... -> in_dn.npy
import ctypes as C,numpy as np,sys,time,os
L=C.CDLL('/Applications/Blender.app/Contents/Resources/lib/libOpenImageDenoise.dylib')
for f,r,a in(('oidnNewDevice',C.c_void_p,[C.c_int]),('oidnCommitDevice',None,[C.c_void_p]),('oidnNewFilter',C.c_void_p,[C.c_void_p,C.c_char_p]),('oidnNewBuffer',C.c_void_p,[C.c_void_p,C.c_size_t]),('oidnGetBufferData',C.c_void_p,[C.c_void_p]),('oidnSetFilterImage',None,[C.c_void_p,C.c_char_p,C.c_void_p,C.c_int]+[C.c_size_t]*5),('oidnSetFilterBool',None,[C.c_void_p,C.c_char_p,C.c_bool]),('oidnCommitFilter',None,[C.c_void_p]),('oidnExecuteFilter',None,[C.c_void_p]),('oidnGetDeviceError',C.c_int,[C.c_void_p,C.POINTER(C.c_char_p)])):
    q=getattr(L,f);q.restype=r;q.argtypes=a
D=L.oidnNewDevice(0);L.oidnCommitDevice(D)
def dn(a):
    h,w=a.shape[:2];n=h*w*12;bi=L.oidnNewBuffer(D,n);bo=L.oidnNewBuffer(D,n);p=L.oidnGetBufferData(bi);src=np.ascontiguousarray(a[...,:3],np.float32);C.memmove(p,src.ctypes.data,n)
    F=L.oidnNewFilter(D,b'RT');L.oidnSetFilterBool(F,b'hdr',True);L.oidnSetFilterImage(F,b'color',bi,3,w,h,0,0,0);L.oidnSetFilterImage(F,b'output',bo,3,w,h,0,0,0);L.oidnCommitFilter(F);L.oidnExecuteFilter(F)
    e=C.c_char_p();c=L.oidnGetDeviceError(D,C.byref(e));
    if c:print('OIDN',c,e.value)
    o=np.empty((h,w,3),np.float32);C.memmove(o.ctypes.data,L.oidnGetBufferData(bo),n);return o
if __name__=='__main__':
    for f in sys.argv[1:]:t=time.time();a=np.load(f).astype(np.float32);o=dn(a);np.save(f[:-4]+'_dn.npy',o.astype(np.float16));print(os.path.basename(f),a.shape,'%.1fs'%(time.time()-t),a[...,:3].mean(),o.mean())

-- Para o banco que JÁ existe: limita o bucket de fotos a JPEG de até 3 MB.
update storage.buckets
   set file_size_limit = 3145728, allowed_mime_types = array['image/jpeg']
 where id = 'encomendas';

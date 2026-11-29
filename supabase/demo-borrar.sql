-- Borra los pedidos de demostración (los items se borran solos por el on delete cascade).
delete from pedidos where texto_original like '[DEMO]%';

exports.index = (req, res) => {
  res.render('home/index', {
    title: 'Kundu Technology',
    user: req.user || null
  });
};


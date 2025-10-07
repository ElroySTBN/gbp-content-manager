import React, { useState, useEffect } from 'react';
import { Calendar, Image, FileText, Users, Plus, Send, Eye, Clock, CheckCircle, XCircle, BarChart3, Settings, LogOut, Upload, Trash2, Edit3, Copy, Save } from 'lucide-react';

// Configuration OAuth Google
const GOOGLE_CLIENT_ID = '834405869467-6ofnqianie92mvusek5sg4k5js6563bi.apps.googleusercontent.com';
const REDIRECT_URI = window.location.origin;
const SCOPES = 'https://www.googleapis.com/auth/business.manage';

const GBPContentManager = () => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [clients, setClients] = useState([
    { id: 1, name: 'Restaurant Le Gourmet', status: 'active', postsScheduled: 12 },
    { id: 2, name: 'Salon de Coiffure Chic', status: 'active', postsScheduled: 8 },
    { id: 3, name: 'Boulangerie Artisanale', status: 'active', postsScheduled: 15 }
  ]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [posts, setPosts] = useState([]);
  const [imageLibrary, setImageLibrary] = useState([]);
  const [textTemplates, setTextTemplates] = useState([
    { id: 1, name: 'Promotion Weekend', text: '🎉 Ce weekend, profitez de notre offre spéciale ! #promotion #weekend' },
    { id: 2, name: 'Nouveauté', text: '✨ Découvrez notre nouvelle collection ! #nouveauté #tendance' },
    { id: 3, name: 'Événement', text: '📅 Rejoignez-nous pour un événement exceptionnel ! #événement' }
  ]);
  const [newPost, setNewPost] = useState({
    type: 'UPDATE',
    title: '',
    text: '',
    image: null,
    cta: 'LEARN_MORE',
    ctaUrl: '',
    scheduleDate: '',
    scheduleTime: '',
    client: null,
    offerCode: '',
    offerTerms: '',
    eventStartDate: '',
    eventEndDate: '',
    eventStartTime: '',
    eventEndTime: ''
  });
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  // Types de posts
  const postTypes = [
    { value: 'UPDATE', label: '📢 Mise à jour', desc: 'Post général pour partager des nouvelles' },
    { value: 'OFFER', label: '🎁 Offre', desc: 'Promotion avec code promo' },
    { value: 'EVENT', label: '📅 Événement', desc: 'Annoncer un événement avec dates' }
  ];

  // Call-to-Actions disponibles
  const ctaOptions = [
    { value: 'LEARN_MORE', label: 'En savoir plus' },
    { value: 'BOOK', label: 'Réserver' },
    { value: 'ORDER', label: 'Commander' },
    { value: 'SHOP', label: 'Acheter' },
    { value: 'SIGN_UP', label: "S'inscrire" },
    { value: 'CALL', label: 'Appeler' }
  ];

  // Connexion Google OAuth
  const handleGoogleLogin = () => {
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=token&scope=${encodeURIComponent(SCOPES)}`;
    window.location.href = authUrl;
  };

  // Récupérer le token depuis l'URL après redirect
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      if (token) {
        setAccessToken(token);
        setUser({ name: 'Utilisateur', email: 'user@example.com' });
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  // Déconnexion
  const handleLogout = () => {
    setAccessToken(null);
    setUser(null);
  };

  // Upload d'image
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage = {
          id: Date.now(),
          url: reader.result,
          name: file.name,
          uploadDate: new Date().toLocaleDateString()
        };
        setImageLibrary([...imageLibrary, newImage]);
      };
      reader.readAsDataURL(file);
    }
  };

  // Sélectionner une image de la bibliothèque
  const selectImageFromLibrary = (image) => {
    setNewPost({ ...newPost, image: image.url });
    setShowImageLibrary(false);
  };

  // Appliquer un template
  const applyTemplate = (template) => {
    setNewPost({ ...newPost, text: template.text });
    setShowTemplates(false);
  };

  // Créer un post
  const createPost = async () => {
    if (!newPost.client || !newPost.text) {
      alert('Veuillez sélectionner un client et ajouter du texte');
      return;
    }

    const post = {
      id: Date.now(),
      ...newPost,
      status: 'scheduled',
      createdAt: new Date().toISOString()
    };

    setPosts([...posts, post]);
    setShowNewPostModal(false);
    
    // Reset form
    setNewPost({
      type: 'UPDATE',
      title: '',
      text: '',
      image: null,
      cta: 'LEARN_MORE',
      ctaUrl: '',
      scheduleDate: '',
      scheduleTime: '',
      client: null,
      offerCode: '',
      offerTerms: '',
      eventStartDate: '',
      eventEndDate: '',
      eventStartTime: '',
      eventEndTime: ''
    });

    alert('Post planifié avec succès !');
  };

  // Publier un post via l'API Google
  const publishPost = async (post) => {
    if (!accessToken) {
      alert('Veuillez vous connecter à Google');
      return;
    }

    try {
      // Construction du body selon le type de post
      let postData = {
        languageCode: 'fr-FR',
        summary: post.text,
        topicType: post.type
      };

      // Ajouter les champs spécifiques selon le type
      if (post.type === 'EVENT' && post.title) {
        postData.event = {
          title: post.title,
          schedule: {
            startDate: post.eventStartDate,
            startTime: post.eventStartTime,
            endDate: post.eventEndDate,
            endTime: post.eventEndTime
          }
        };
      }

      if (post.type === 'OFFER' && post.title) {
        postData.offer = {
          title: post.title,
          couponCode: post.offerCode,
          redeemOnlineUrl: post.ctaUrl,
          termsConditions: post.offerTerms
        };
      }

      if (post.cta && post.ctaUrl) {
        postData.callToAction = {
          actionType: post.cta,
          url: post.ctaUrl
        };
      }

      if (post.image) {
        postData.media = [{
          mediaFormat: 'PHOTO',
          sourceUrl: post.image
        }];
      }

      // Ici, on ferait l'appel API réel
      // const response = await fetch(`https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/{locationId}/localPosts`, {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${accessToken}`,
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify(postData)
      // });

      // Simulation de succès
      const updatedPosts = posts.map(p => 
        p.id === post.id ? { ...p, status: 'published' } : p
      );
      setPosts(updatedPosts);
      alert('Post publié avec succès sur Google Business Profile !');
    } catch (error) {
      console.error('Erreur lors de la publication:', error);
      alert('Erreur lors de la publication du post');
    }
  };

  // Supprimer un post
  const deletePost = (postId) => {
    if (confirm('Voulez-vous vraiment supprimer ce post ?')) {
      setPosts(posts.filter(p => p.id !== postId));
    }
  };

  // Page de connexion
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="bg-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">GBP Content Manager</h1>
            <p className="text-gray-600">Gérez vos posts Google Business Profile en toute simplicité</p>
          </div>
          
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white border-2 border-gray-300 rounded-lg px-6 py-4 flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="text-gray-700 font-semibold">Se connecter avec Google</span>
          </button>

          <p className="text-xs text-gray-500 mt-6 text-center">
            Connexion sécurisée via OAuth 2.0
          </p>
        </div>
      </div>
    );
  }

  // Dashboard principal
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <BarChart3 className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-800">GBP Content Manager</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut size={18} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-2">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BarChart3 size={20} />
              <span className="font-medium">Dashboard</span>
            </button>

            <button
              onClick={() => setCurrentView('calendar')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'calendar' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Calendar size={20} />
              <span className="font-medium">Calendrier</span>
            </button>

            <button
              onClick={() => setCurrentView('clients')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'clients' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Users size={20} />
              <span className="font-medium">Clients</span>
            </button>

            <button
              onClick={() => setCurrentView('library')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'library' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Image size={20} />
              <span className="font-medium">Bibliothèque</span>
            </button>

            <button
              onClick={() => setCurrentView('templates')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'templates' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText size={20} />
              <span className="font-medium">Templates</span>
            </button>
          </nav>

          <button
            onClick={() => setShowNewPostModal(true)}
            className="w-full mt-6 bg-indigo-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Nouveau Post
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Tableau de bord</h2>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl p-6 shadow-sm border">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-gray-600 text-sm font-medium">Posts planifiés</h3>
                    <Clock className="text-blue-500" size={24} />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">{posts.filter(p => p.status === 'scheduled').length}</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-gray-600 text-sm font-medium">Posts publiés</h3>
                    <CheckCircle className="text-green-500" size={24} />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">{posts.filter(p => p.status === 'published').length}</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-gray-600 text-sm font-medium">Clients actifs</h3>
                    <Users className="text-purple-500" size={24} />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">{clients.length}</p>
                </div>
              </div>

              {/* Posts récents */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Posts récents</h3>
                {posts.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="mx-auto text-gray-300 mb-3" size={48} />
                    <p className="text-gray-500">Aucun post pour le moment</p>
                    <button
                      onClick={() => setShowNewPostModal(true)}
                      className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Créer votre premier post
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {posts.slice(0, 5).map(post => {
                      const client = clients.find(c => c.id === post.client);
                      return (
                        <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center gap-4">
                            {post.image && (
                              <img src={post.image} alt="" className="w-16 h-16 rounded-lg object-cover" />
                            )}
                            <div>
                              <p className="font-medium text-gray-800">{post.text.substring(0, 50)}...</p>
                              <p className="text-sm text-gray-500">{client?.name} • {post.scheduleDate}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {post.status === 'scheduled' && (
                              <>
                                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">Planifié</span>
                                <button
                                  onClick={() => publishPost(post)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                  title="Publier maintenant"
                                >
                                  <Send size={18} />
                                </button>
                              </>
                            )}
                            {post.status === 'published' && (
                              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">Publié</span>
                            )}
                            <button
                              onClick={() => deletePost(post.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Calendar View */}
          {currentView === 'calendar' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Calendrier des publications</h2>
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="grid grid-cols-7 gap-2">
                  {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                    <div key={day} className="text-center font-semibold text-gray-600 py-2">
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: 35 }, (_, i) => {
                    const postsOnDay = posts.filter(p => {
                      const postDate = new Date(p.scheduleDate);
                      return postDate.getDate() === (i % 30) + 1;
                    });
                    return (
                      <div key={i} className="border rounded-lg p-2 min-h-[100px] hover:bg-gray-50">
                        <div className="font-medium text-gray-600 mb-1">{(i % 30) + 1}</div>
                        {postsOnDay.map(post => (
                          <div key={post.id} className="text-xs bg-indigo-100 text-indigo-700 rounded px-2 py-1 mb-1 truncate">
                            {clients.find(c => c.id === post.client)?.name}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Clients View */}
          {currentView === 'clients' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Gestion des clients</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clients.map(client => (
                  <div key={client.id} className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-gray-800">{client.name}</h3>
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">Actif</span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">Posts planifiés: <span className="font-semibold">{posts.filter(p => p.client === client.id).length}</span></p>
                      <button
                        onClick={() => {
                          setSelectedClient(client.id);
                          setShowNewPostModal(true);
                        }}
                        className="w-full mt-4 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
                      >
                        Créer un post
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Library View */}
          {currentView === 'library' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Bibliothèque d'images</h2>
                <label className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer flex items-center gap-2">
                  <Upload size={18} />
                  Ajouter une image
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              
              {imageLibrary.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                  <Image className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500 mb-4">Aucune image dans la bibliothèque</p>
                  <label className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer">
                    Ajouter votre première image
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {imageLibrary.map(image => (
                    <div key={image.id} className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
                      <img src={image.url} alt={image.name} className="w-full h-40 object-cover" />
                      <div className="p-3">
                        <p className="text-sm font-medium text-gray-800 truncate">{image.name}</p>
                        <p className="text-xs text-gray-500">{image.uploadDate}</p>
                        <button
                          onClick={() => {
                            if (confirm('Supprimer cette image ?')) {
                              setImageLibrary(imageLibrary.filter(img => img.id !== image.id));
                            }
                          }}
                          className="mt-2 w-full text-red-600 hover:bg-red-50 px-2 py-1 rounded text-sm"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Templates View */}
          {currentView === 'templates' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Templates de texte</h2>
              <div className="space-y-4">
                {textTemplates.map(template => (
                  <div key={template.id} className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 mb-2">{template.name}</h3>
                        <p className="text-gray-600">{template.text}</p>
                      </div>
                      <button
                        onClick={() => {
                          setNewPost({ ...newPost, text: template.text });
                          setShowNewPostModal(true);
                          setCurrentView('dashboard');
                        }}
                        className="ml-4 p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                        title="Utiliser ce template"
                      >
                        <Copy size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal Nouveau Post */}
      {showNewPostModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Créer un nouveau post</h3>
              <button
                onClick={() => setShowNewPostModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Sélection du client */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client <span className="text-red-500">*</span>
                </label>
                <select
                  value={newPost.client || ''}
                  onChange={(e) => setNewPost({ ...newPost, client: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Sélectionner un client</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              </div>

              {/* Type de post */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type de post</label>
                <div className="grid grid-cols-3 gap-3">
                  {postTypes.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setNewPost({ ...newPost, type: type.value })}
                      className={`p-4 border-2 rounded-lg text-center transition-all ${
                        newPost.type === type.value
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{type.label.split(' ')[0]}</div>
                      <div className="font-medium text-sm text-gray-800">{type.label.split(' ').slice(1).join(' ')}</div>
                      <div className="text-xs text-gray-500 mt-1">{type.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Titre (pour Offres et Événements) */}
              {(newPost.type === 'OFFER' || newPost.type === 'EVENT') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Titre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    placeholder={newPost.type === 'OFFER' ? 'Ex: -20% sur tous les produits' : 'Ex: Soirée Portes Ouvertes'}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              )}

              {/* Texte du post */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Texte du post <span className="text-red-500">*</span>
                  </label>
                  <button
                    onClick={() => setShowTemplates(true)}
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                  >
                    <FileText size={16} />
                    Utiliser un template
                  </button>
                </div>
                <textarea
                  value={newPost.text}
                  onChange={(e) => setNewPost({ ...newPost, text: e.target.value })}
                  placeholder="Rédigez votre message... (max 1500 caractères)"
                  rows={4}
                  maxLength={1500}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">{newPost.text.length}/1500 caractères</p>
              </div>

              {/* Image */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Image</label>
                  <button
                    onClick={() => setShowImageLibrary(true)}
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                  >
                    <Image size={16} />
                    Bibliothèque
                  </button>
                </div>
                {newPost.image ? (
                  <div className="relative">
                    <img src={newPost.image} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                    <button
                      onClick={() => setNewPost({ ...newPost, image: null })}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-indigo-500 transition-colors block">
                    <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-sm text-gray-600">Cliquez pour ajouter une image</p>
                    <p className="text-xs text-gray-400 mt-1">Recommandé: 1080x1080px</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setNewPost({ ...newPost, image: reader.result });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Dates pour Événements */}
              {newPost.type === 'EVENT' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
                    <input
                      type="date"
                      value={newPost.eventStartDate}
                      onChange={(e) => setNewPost({ ...newPost, eventStartDate: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Heure de début</label>
                    <input
                      type="time"
                      value={newPost.eventStartTime}
                      onChange={(e) => setNewPost({ ...newPost, eventStartTime: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de fin</label>
                    <input
                      type="date"
                      value={newPost.eventEndDate}
                      onChange={(e) => setNewPost({ ...newPost, eventEndDate: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Heure de fin</label>
                    <input
                      type="time"
                      value={newPost.eventEndTime}
                      onChange={(e) => setNewPost({ ...newPost, eventEndTime: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              {/* Champs pour Offres */}
              {newPost.type === 'OFFER' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Code promo (optionnel)</label>
                    <input
                      type="text"
                      value={newPost.offerCode}
                      onChange={(e) => setNewPost({ ...newPost, offerCode: e.target.value })}
                      placeholder="Ex: PROMO20"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Conditions (optionnel)</label>
                    <textarea
                      value={newPost.offerTerms}
                      onChange={(e) => setNewPost({ ...newPost, offerTerms: e.target.value })}
                      placeholder="Ex: Valable jusqu'au 31/12/2025"
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              {/* Call-to-Action */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bouton d'action</label>
                  <select
                    value={newPost.cta}
                    onChange={(e) => setNewPost({ ...newPost, cta: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {ctaOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL (optionnel)</label>
                  <input
                    type="url"
                    value={newPost.ctaUrl}
                    onChange={(e) => setNewPost({ ...newPost, ctaUrl: e.target.value })}
                    placeholder="https://votre-site.com"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Planification */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de publication <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={newPost.scheduleDate}
                    onChange={(e) => setNewPost({ ...newPost, scheduleDate: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heure</label>
                  <input
                    type="time"
                    value={newPost.scheduleTime}
                    onChange={(e) => setNewPost({ ...newPost, scheduleTime: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Prévisualisation */}
              {newPost.text && (
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <p className="text-sm font-medium text-gray-700 mb-2">Prévisualisation</p>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    {newPost.image && (
                      <img src={newPost.image} alt="Preview" className="w-full h-48 object-cover rounded-lg mb-3" />
                    )}
                    {newPost.title && (
                      <h4 className="font-bold text-gray-800 mb-2">{newPost.title}</h4>
                    )}
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{newPost.text}</p>
                    {newPost.ctaUrl && (
                      <button className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        {ctaOptions.find(o => o.value === newPost.cta)?.label}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer avec boutons */}
            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowNewPostModal(false)}
                className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={createPost}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center gap-2"
              >
                <Save size={18} />
                Planifier le post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bibliothèque d'images */}
      {showImageLibrary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Bibliothèque d'images</h3>
              <button
                onClick={() => setShowImageLibrary(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-6">
              {imageLibrary.length === 0 ? (
                <div className="text-center py-12">
                  <Image className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500">Aucune image disponible</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {imageLibrary.map(image => (
                    <button
                      key={image.id}
                      onClick={() => selectImageFromLibrary(image)}
                      className="relative group cursor-pointer rounded-lg overflow-hidden border-2 border-transparent hover:border-indigo-600 transition-all"
                    >
                      <img src={image.url} alt={image.name} className="w-full h-40 object-cover" />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                        <CheckCircle className="text-white opacity-0 group-hover:opacity-100 transition-all" size={32} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Templates */}
      {showTemplates && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Choisir un template</h3>
              <button
                onClick={() => setShowTemplates(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-6 space-y-3">
              {textTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => applyTemplate(template)}
                  className="w-full text-left p-4 border-2 rounded-lg hover:border-indigo-600 hover:bg-indigo-50 transition-all"
                >
                  <h4 className="font-bold text-gray-800 mb-1">{template.name}</h4>
                  <p className="text-gray-600 text-sm">{template.text}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GBPContentManager;